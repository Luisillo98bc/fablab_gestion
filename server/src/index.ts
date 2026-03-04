import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import labRoutes from './routes/lab.routes';
import resourceRoutes from './routes/resource.routes';
import reservationRoutes from './routes/reservation.routes';
import affidavitRoutes from './routes/affidavit.routes';
import serviceSheetRoutes from './routes/serviceSheet.routes';
import cycleRoutes from './routes/cycle.routes';
import statsRoutes from './routes/stats.routes';
import reportRoutes from './routes/report.routes';
import kardexRoutes from './routes/kardex.routes';
import notificationRoutes from './routes/notification.routes';
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/affidavits', affidavitRoutes);
app.use('/api/service-sheets', serviceSheetRoutes);
app.use('/api/cycles', cycleRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/kardex', kardexRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Error handling middleware (must be last)
app.use(errorHandler);


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export { app, prisma };
