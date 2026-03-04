import { Router } from 'express';
import { getAffidavitByReservation, createAffidavit } from '../controllers/affidavit.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/:reservationId', getAffidavitByReservation);
router.post('/', createAffidavit);

export default router;
