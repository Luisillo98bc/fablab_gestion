import { Router } from 'express';
import {
    getDashboardStats,
    getReservationsTrend,
    getLabUsage,
    getTopResources,
    getLowStockResources,
    getRecentActivity,
    getCalendarReservations,
    getKPIs,
    getConsumptionByCategory,
    getReservationHeatmap,
    getActiveUsers,
    getCycleComparison
} from '../controllers/stats.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Dashboard overview stats
router.get('/', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getDashboardStats);

// Reservations trend (last 6 months)
router.get('/reservations-trend', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getReservationsTrend);

// Lab usage statistics
router.get('/lab-usage', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getLabUsage);

// Top consumed resources
router.get('/top-resources', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getTopResources);

// Low stock resources
router.get('/low-stock', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getLowStockResources);

// Recent activity feed
router.get('/recent-activity', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getRecentActivity);

// Calendar reservations
router.get('/calendar', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getCalendarReservations);

// KPI indicators
router.get('/kpis', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getKPIs);

// Consumption by category
router.get('/consumption-by-category', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getConsumptionByCategory);

// Reservation heatmap
router.get('/heatmap', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getReservationHeatmap);

// Active users statistics
router.get('/active-users', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getActiveUsers);

// Cycle comparison
router.get('/cycle-comparison', authenticateToken, authorizeRole(['ADMIN', 'TECHNICIAN']), getCycleComparison);

export default router;
