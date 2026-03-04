import { Router } from 'express';
import { getResources, createResource, updateResource, deleteResource } from '../controllers/resource.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getResources);
router.post('/', authenticateToken, authorizeRole(['ADMIN']), createResource);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), updateResource);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), deleteResource);

export default router;
