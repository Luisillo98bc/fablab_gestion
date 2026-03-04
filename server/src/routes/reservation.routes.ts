import { Router } from 'express';
import { createReservation, getMyReservations, getAllReservations, updateReservationStatus, getReservationById, checkInReservation, updateReservationResources } from '../controllers/reservation.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.post('/', createReservation);
router.get('/me', getMyReservations);
router.get('/', authorizeRole(['ADMIN', 'TECHNICIAN']), getAllReservations);
router.patch('/:id/status', authorizeRole(['ADMIN', 'TECHNICIAN']), updateReservationStatus);
router.post('/:id/checkin', authorizeRole(['ADMIN', 'TECHNICIAN']), checkInReservation);
router.put('/:id/resources', authorizeRole(['ADMIN', 'TECHNICIAN']), updateReservationResources);
router.get('/:id', authorizeRole(['ADMIN', 'TECHNICIAN', 'STUDENT']), getReservationById);

export default router;
