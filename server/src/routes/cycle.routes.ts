import { Router } from 'express';
import { createCycle, getAllCycles, getActiveCycle, updateCycle, deleteCycle } from '../controllers/cycle.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getAllCycles);
router.get('/active', getActiveCycle);

// Admin only operations
router.post('/', authorizeRole(['ADMIN']), createCycle);
router.put('/:id', authorizeRole(['ADMIN']), updateCycle);
router.delete('/:id', authorizeRole(['ADMIN']), deleteCycle);

export default router;
