import { Router } from 'express';

import {
  getPosts,
  getPostById,
  getUserPosts,
  createPost,
  updatePost,
  deletePost,
} from '../controllers/post.controller.js';

import {
  isAuthenticated,
} from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getPosts);

router.get('/:id', getPostById);

router.get('/user/:userId', getUserPosts);

router.post(
  '/',
  isAuthenticated,
  createPost
);

router.put(
  '/:id',
  isAuthenticated,
  updatePost
);

router.delete(
  '/:id',
  isAuthenticated,
  deletePost
);

export default router;