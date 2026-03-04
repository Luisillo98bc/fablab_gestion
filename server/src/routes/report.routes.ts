import { Router } from 'express';
import { getCycleReport } from '../controllers/report.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);
router.use(authorizeRole(['ADMIN', 'TECHNICIAN']));

router.get('/cycle/:cycleId', getCycleReport);

export default router;
