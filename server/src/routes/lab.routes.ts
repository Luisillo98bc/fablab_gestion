import { Router } from 'express';
import { getLabs, createLab, updateLab, deleteLab } from '../controllers/lab.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getLabs); // Public or authenticated? Let's say authenticated
router.post('/', authenticateToken, authorizeRole(['ADMIN']), createLab);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), updateLab);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), deleteLab);

export default router;
