import { Router } from 'express';

import {
  createUser,
  getUsers,
  getUserById,
  getUserPosts,
  updateUser,
  deleteUser,
} from '../controllers/user.controller.js';

import {
  isAuthenticated,
  hasRole,
} from '../middlewares/auth.middleware.js';

import {
  registerLimiter,
} from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.post(
  '/',
  registerLimiter,
  createUser
);

router.get(
  '/',
  isAuthenticated,
  getUsers
);

router.get(
  '/:id',
  isAuthenticated,
  getUserById
);

router.get(
  '/:id/posts',
  isAuthenticated,
  getUserPosts
);

router.put(
  '/:id',
  isAuthenticated,
  updateUser
);

router.delete(
  '/:id',
  isAuthenticated,
  hasRole('admin'),
  deleteUser
);

export default router;