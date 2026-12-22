import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, me, updateMe, socketToken } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts, please try again in a few minutes' },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, me);
router.get('/socket-token', protect, socketToken);
router.patch('/me', protect, updateMe);

export default router;
