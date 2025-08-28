import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Row, Col, Spinner, Alert, Button } from 'react-bootstrap';
import { GET_POSTS } from '../../graphql/queries';
import { Post } from '../../types';
import PostCard from './PostCard';

interface PostListProps {
  key?: number;
}

const PostList: React.FC<PostListProps> = ({ key }) => {
  const [refreshCount, setRefreshCount] = useState(0);
  const { loading, error, data, refetch } = useQuery(GET_POSTS, {
    variables: { limit: 20 },
    fetchPolicy: 'cache-and-network'
  });

  const handleRefresh = () => {
    setRefreshCount(prev => prev + 1);
    refetch();
  };

  const handlePostUpdate = () => {
    refetch(); 
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-muted mt-2">Loading posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error loading posts</Alert.Heading>
        <p>{error.message}</p>
        <Button onClick={handleRefresh} variant="outline-danger" size="sm">
          Try Again
        </Button>
      </Alert>
    );
  }

  if (!data.posts || data.posts.length === 0) {
    return (
      <Alert variant="info">
        <Alert.Heading>No posts yet</Alert.Heading>
        <p>Be the first to create a post!</p>
      </Alert>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-end mb-3">
        <Button onClick={handleRefresh} variant="outline-primary" size="sm">
          Refresh
        </Button>
      </div>
      
      <Row>
        {data.posts.map((post: Post) => (
          <Col key={post.id} lg={8} className="mx-auto mb-4">
            <PostCard post={post} onUpdate={handlePostUpdate} />
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default PostList;