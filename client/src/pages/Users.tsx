import React from 'react';
import { useQuery } from '@apollo/client/react';
import { Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { GET_USERS } from '../graphql/queries';
import { User } from '../types';
import UserCard from '../components/users/UserCard';

const Users: React.FC = () => {
  const { loading, error, data } = useQuery(GET_USERS, {
    variables: { limit: 50 }
  });

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        Error loading users: {error.message}
      </Alert>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 fw-bold">Users</h1>
        <p className="text-muted mb-0">Total: {data.users.length} users</p>
      </div>

      <Row>
        {data.users.map((user: User) => (
          <Col key={user.id} md={6} lg={4} className="mb-4">
            <UserCard user={user} />
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Users;