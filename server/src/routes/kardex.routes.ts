import { Router } from 'express';
import { getKardexHistory, createTransaction } from '../controllers/kardex.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getKardexHistory);
router.post('/', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), createTransaction);

export default router;
