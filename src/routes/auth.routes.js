import { Router } from 'express';

import {
  login,
  logout,
  me,
} from '../controllers/auth.controller.js';

import {
  isAuthenticated,
} from '../middlewares/auth.middleware.js';

import {
  authLimiter,
} from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.post('/login', authLimiter, login);

router.post('/logout', logout);

router.get('/me', isAuthenticated, me);

export default router;