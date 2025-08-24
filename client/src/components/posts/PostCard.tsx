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
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { user } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(
    post.likes?.some(like => like.author?.id === user?.id) || false
  );

  const [likePost] = useMutation(LIKE_POST);
  const [unlikePost] = useMutation(UNLIKE_POST);
  const [createComment] = useMutation(CREATE_COMMENT, {
    update(cache, { data: { createComment: newComment } }) {
      cache.modify({
        id: cache.identify(post),
        fields: {
          comments(existingComments = []) {
            return [...existingComments, newComment];
          },
        },
      });
    },
  });

  const handleLike = async () => {
    try {
      if (isLiked) {
        await unlikePost({ variables: { postId: post.id } });
        setIsLiked(false);
      } else {
        await likePost({ variables: { postId: post.id } });
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await createComment({
        variables: {
          postId: post.id,
          text: commentText.trim()
        }
      });
      setCommentText('');
    } catch (error) {
      console.error('Error creating comment:', error);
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
          >
            <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
            <span>{post.likes?.length || 0}</span>
          </Button>
          
          <Badge bg="light" text="dark" className="d-flex align-items-center gap-1">
            <MessageCircle size={16} />
            <span>{post.comments?.length || 0}</span>
          </Badge>
        </div>

        {/* Comments section */}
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
                    <p className="mb-0">{comment.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Form onSubmit={handleComment} className="d-flex gap-2">
            <Form.Control
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              size="sm"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!commentText.trim()}
            >
              <Send size={16} />
            </Button>
          </Form>
        </div>
      </Card.Body>
    </Card>
  );
};

export default PostCard;