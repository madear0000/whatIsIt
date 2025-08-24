import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import { User } from '../../types';
import { MessageSquare, User as UserIcon } from 'lucide-react';

interface UserCardProps {
  user: User;
}

const UserCard: React.FC<UserCardProps> = ({ user }) => {
  return (
    <Card className="h-100 shadow-sm hover-shadow transition-all">
      <Card.Body className="text-center">
        <div className="mb-3">
          <span className="display-5">{user.icon}</span>
        </div>
        
        <h5 className="fw-bold mb-2">{user.username}</h5>
        
        <div className="d-flex justify-content-center gap-3 text-muted mb-3">
          <small className="d-flex align-items-center gap-1">
            <MessageSquare size={14} />
            {user.posts?.length || 0} posts
          </small>
          <Badge bg={user.isAdmin ? 'primary' : 'secondary'}>
            {user.isAdmin ? 'Admin' : 'User'}
          </Badge>
        </div>

        <div className="text-center">
          <small className="text-muted">ID: {user.id}</small>
        </div>
      </Card.Body>
    </Card>
  );
};

export default UserCard;