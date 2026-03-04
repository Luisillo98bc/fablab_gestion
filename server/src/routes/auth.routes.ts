import { Router } from 'express';
import { register, login, logout, getMe, googleLogin } from '../controllers/auth.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/logout', logout);
router.get('/me', authenticateToken, getMe);

export default router;
