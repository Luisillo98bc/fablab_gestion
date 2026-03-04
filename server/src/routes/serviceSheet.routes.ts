import { Router } from 'express';
import { createServiceSheet, getServiceSheets, getServiceSheetById } from '../controllers/serviceSheet.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

// Create: Tech/Admin
router.post('/', authorizeRole(['ADMIN', 'TECHNICIAN']), createServiceSheet);

// List: Tech/Admin (Maybe student sees their own? For now Admin/Tech)
router.get('/', authorizeRole(['ADMIN', 'TECHNICIAN']), getServiceSheets);

// Detail
router.get('/:id', authorizeRole(['ADMIN', 'TECHNICIAN']), getServiceSheetById);

export default router;
