import React from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_USERS } from '../../graphql/queries';
import { User } from '../../types';
import UserCard from './UserCard';
import LoadingSpinner from '../common/LoadingSpinner';
import { Row, Col, Alert } from 'react-bootstrap';

const UserList: React.FC = () => {
  const { loading, error, data } = useQuery(GET_USERS, {
    variables: { limit: 50 }
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <Alert variant="danger">Error: {error.message}</Alert>;

  return (
    <Row>
      {data.users.map((user: User) => (
        <Col key={user.id} md={6} lg={4} className="mb-4">
          <UserCard user={user} />
        </Col>
      ))}
    </Row>
  );
};

export default UserList;