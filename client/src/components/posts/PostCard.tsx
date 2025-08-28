import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Card, Form, Button, Badge } from 'react-bootstrap';
import { LIKE_POST, UNLIKE_POST, CREATE_COMMENT } from '../../graphql/mutations';
import { Post, Comment } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onUpdate }) => {
  const { user, token } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(
    post.likes?.some(like => like.author.id === user?.id) || false
  );
  const [localLikesCount, setLocalLikesCount] = useState(post.likes?.length || 0);

  const [likePost] = useMutation(LIKE_POST);
  const [unlikePost] = useMutation(UNLIKE_POST);
  const [createComment, { loading: commentLoading }] = useMutation(CREATE_COMMENT);

  const handleLike = async () => {
    if (!token) {
      alert('Please login to like posts');
      return;
    }

    try {
      if (isLiked) {
        await unlikePost({
          variables: {
            postId: parseInt(post.id.toString()),
            token: token
          }
        });
        setIsLiked(false);
        setLocalLikesCount(prev => prev - 1);
      } else {
        await likePost({
          variables: {
            postId: parseInt(post.id.toString()),
            token: token
          }
        });
        setIsLiked(true);
        setLocalLikesCount(prev => prev + 1);
      }
      
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error toggling like:', error);
      alert('Error liking post');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !token) return;

    try {
      await createComment({
        variables: {
          postId: parseInt(post.id.toString()),
          text: commentText.trim(),
          token: token
        },
        update: (cache, { data }) => {
          if (data?.createComment) {
            cache.modify({
              id: cache.identify(post),
              fields: {
                comments(existingComments = []) {
                  return [...existingComments, data.createComment];
                },
              },
            });
          }
        }
      });
      
      setCommentText('');
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error creating comment:', error);
      alert('Error adding comment');
    }
  };

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Body>
        <div className="d-flex align-items-center gap-3 mb-3">
          <span className="fs-4">{post.author?.icon}</span>
          <div>
            <h6 className="mb-0 fw-bold">{post.author?.username}</h6>
            <small className="text-muted">
              {post.createdAt && formatDate(post.createdAt)}
            </small>
          </div>
        </div>

        <h5 className="fw-bold mb-3">{post.title}</h5>
        <p className="text-muted mb-4">{post.body}</p>

        <div className="d-flex align-items-center gap-4 mb-3">
          <Button
            variant={isLiked ? "primary" : "outline-primary"}
            size="sm"
            onClick={handleLike}
            className="d-flex align-items-center gap-1"
            disabled={!user}
          >
            <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
            <span>{localLikesCount}</span>
          </Button>
          
          <Badge bg="light" text="dark" className="d-flex align-items-center gap-1">
            <MessageCircle size={16} />
            <span>{post.comments?.length || 0}</span>
          </Badge>
        </div>

        <div className="border-top pt-3">
          <h6 className="fw-semibold mb-3">Comments</h6>
          
          <div className="mb-3">
            {post.comments?.map((comment: Comment) => (
              <div key={comment.id} className="d-flex gap-2 mb-3">
                <span className="fs-5">{comment.author?.icon}</span>
                <div className="flex-grow-1">
                  <div className="bg-light rounded p-3">
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <span className="fw-semibold">{comment.author?.username}</span>
                      <small className="text-muted">
                        {comment.createdAt && formatDate(comment.createdAt)}
                      </small>
                    </div>
                    <p className="mb-0 text-dark">{comment.text}</p>
                  </div>
                </div>
              </div>
            ))}
            
            {(!post.comments || post.comments.length === 0) && (
              <p className="text-muted text-center">No comments yet</p>
            )}
          </div>

          {user ? (
            <Form onSubmit={handleComment} className="d-flex gap-2">
              <Form.Control
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                size="sm"
                disabled={commentLoading}
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!commentText.trim() || commentLoading}
              >
                <Send size={16} />
              </Button>
            </Form>
          ) : (
            <p className="text-muted text-center">Login to comment</p>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default PostCard;