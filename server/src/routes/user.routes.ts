import { Router } from 'express';
import { getUsers, getUserById, createUser, updateUser, deleteUser } from '../controllers/user.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

// Admin only routes
router.get('/', authorizeRole(['ADMIN']), getUsers);
router.post('/', authorizeRole(['ADMIN']), createUser);
router.delete('/:id', authorizeRole(['ADMIN']), deleteUser);

// Self or Admin routes (Controller must check ownership if not Admin)
// Allow all roles to access, logic inside controller will refine
router.get('/:id', getUserById);
router.patch('/:id', updateUser);

export default router;
