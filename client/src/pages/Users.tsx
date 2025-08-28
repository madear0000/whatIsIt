import React from 'react';
import { Container } from 'react-bootstrap';
import UserList from '../components/users/UserList';

const Users: React.FC = () => {
  return (
    <Container>
      <div className="mb-4">
        <h1 className="h2 fw-bold">Users</h1>
        <p className="text-muted mb-0">Browse all community members</p>
      </div>

      <UserList />
    </Container>
  );
};

export default Users;