"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const stats_controller_1 = require("../controllers/stats.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Dashboard overview stats
router.get('/', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getDashboardStats);
// Reservations trend (last 6 months)
router.get('/reservations-trend', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getReservationsTrend);
// Lab usage statistics
router.get('/lab-usage', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getLabUsage);
// Top consumed resources
router.get('/top-resources', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getTopResources);
// Low stock resources
router.get('/low-stock', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getLowStockResources);
// Recent activity feed
router.get('/recent-activity', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getRecentActivity);
// Calendar reservations
router.get('/calendar', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getCalendarReservations);
// KPI indicators
router.get('/kpis', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getKPIs);
// Consumption by category
router.get('/consumption-by-category', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getConsumptionByCategory);
// Reservation heatmap
router.get('/heatmap', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getReservationHeatmap);
// Active users statistics
router.get('/active-users', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getActiveUsers);
// Cycle comparison
router.get('/cycle-comparison', auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRole)(['ADMIN', 'TECHNICIAN']), stats_controller_1.getCycleComparison);
exports.default = router;
