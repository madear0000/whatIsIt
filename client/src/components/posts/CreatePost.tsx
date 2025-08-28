import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import { CREATE_POST } from '../../graphql/mutations';
import { CreatePostData } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { validatePost } from '../../utils/validation';

interface CreatePostProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ isOpen, onClose, onPostCreated }) => {
  const { user, token } = useAuthStore();
  const [formData, setFormData] = useState<CreatePostData>({
    title: '',
    body: ''
  });
  const [errors, setErrors] = useState<Partial<CreatePostData>>({});
  const [showError, setShowError] = useState(false);

  const [createPost, { loading, error }] = useMutation(CREATE_POST, {
    onCompleted: () => {
      onPostCreated();
      setFormData({ title: '', body: '' });
      setErrors({});
      setShowError(false);
    },
    onError: () => {
      setShowError(true);
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof CreatePostData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    setShowError(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validatePost(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await createPost({
        variables: {
          ...formData,
          token: token 
        }
      });
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  return (
    <Modal show={isOpen} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Create New Post</Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && showError && (
            <Alert variant="danger" className="mb-3">
              {error.message}
            </Alert>
          )}
          
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              isInvalid={!!errors.title}
              placeholder="Enter post title"
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.title}
            </Form.Control.Feedback>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Content</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="body"
              value={formData.body}
              onChange={handleChange}
              isInvalid={!!errors.body}
              placeholder="Write your post content..."
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.body}
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Post'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CreatePost;