"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCycleComparison = exports.getActiveUsers = exports.getReservationHeatmap = exports.getConsumptionByCategory = exports.getKPIs = exports.getCalendarReservations = exports.getRecentActivity = exports.getLowStockResources = exports.getTopResources = exports.getLabUsage = exports.getReservationsTrend = exports.getDashboardStats = void 0;
const index_1 = require("../index");
/**
 * Get dashboard statistics
 * Returns: total reservations, resources, low stock count, active labs, pending reservations
 */
const getDashboardStats = async (req, res) => {
    try {
        // Get current month start and end
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        // Total reservations this month
        const totalReservations = await index_1.prisma.reservation.count({
            where: {
                createdAt: {
                    gte: monthStart,
                    lte: monthEnd
                }
            }
        });
        // Total resources
        const totalResources = await index_1.prisma.resource.count();
        // Resources with low stock (stock <= minStock) - using raw query
        const lowStockResult = await index_1.prisma.$queryRaw `
            SELECT COUNT(*)::int as count
            FROM "Resource"
            WHERE type = 'CONSUMABLE'
            AND "totalStock" <= "minStock"
        `;
        const lowStockCount = Number(lowStockResult[0]?.count || 0);
        // Active labs (not in maintenance)
        const activeLabs = await index_1.prisma.lab.count({
            where: {
                isMaintenance: false
            }
        });
        // Pending reservations
        const pendingReservations = await index_1.prisma.reservation.count({
            where: {
                status: 'PENDING'
            }
        });
        // Calculate trends (compare with last month)
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        const lastMonthReservations = await index_1.prisma.reservation.count({
            where: {
                createdAt: {
                    gte: lastMonthStart,
                    lte: lastMonthEnd
                }
            }
        });
        const reservationChange = lastMonthReservations > 0
            ? ((totalReservations - lastMonthReservations) / lastMonthReservations) * 100
            : 0;
        res.json({
            totalReservations,
            totalResources,
            lowStockCount,
            activeLabs,
            pendingReservations,
            trends: {
                reservations: {
                    change: Math.round(reservationChange),
                    period: 'vs mes anterior'
                }
            }
        });
    }
    catch (error) {
        console.error('[STATS ERROR] getDashboardStats:', error);
        res.status(500).json({ message: 'Error fetching dashboard stats' });
    }
};
exports.getDashboardStats = getDashboardStats;
/**
 * Get reservations trend by month
 * Returns: reservations grouped by month and status for the last 6 months
 */
const getReservationsTrend = async (req, res) => {
    try {
        const now = new Date();
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
        const reservations = await index_1.prisma.reservation.findMany({
            where: {
                createdAt: {
                    gte: sixMonthsAgo
                }
            },
            select: {
                createdAt: true,
                status: true
            }
        });
        // Group by month and status
        const trendMap = new Map();
        reservations.forEach(reservation => {
            const monthKey = `${reservation.createdAt.getFullYear()}-${String(reservation.createdAt.getMonth() + 1).padStart(2, '0')}`;
            if (!trendMap.has(monthKey)) {
                trendMap.set(monthKey, {
                    month: monthKey,
                    pending: 0,
                    approved: 0,
                    completed: 0,
                    rejected: 0
                });
            }
            const trend = trendMap.get(monthKey);
            const statusKey = reservation.status.toLowerCase();
            trend[statusKey] = (trend[statusKey] || 0) + 1;
        });
        // Convert to array and sort by month
        const trends = Array.from(trendMap.values()).sort((a, b) => a.month.localeCompare(b.month));
        res.json(trends);
    }
    catch (error) {
        console.error('[STATS ERROR] getReservationsTrend:', error);
        res.status(500).json({ message: 'Error fetching reservations trend' });
    }
};
exports.getReservationsTrend = getReservationsTrend;
/**
 * Get lab usage statistics
 * Returns: occupancy rate for each lab
 */
const getLabUsage = async (req, res) => {
    try {
        const labs = await index_1.prisma.lab.findMany({
            include: {
                reservations: {
                    where: {
                        status: {
                            in: ['APPROVED', 'COMPLETED']
                        }
                    },
                    select: {
                        startTime: true,
                        endTime: true
                    }
                }
            }
        });
        const labUsage = labs.map(lab => {
            // Calculate total reserved hours
            const totalReservedHours = lab.reservations.reduce((sum, reservation) => {
                const hours = (new Date(reservation.endTime).getTime() - new Date(reservation.startTime).getTime()) / (1000 * 60 * 60);
                return sum + hours;
            }, 0);
            // Assume 8 hours/day, 5 days/week, 4 weeks/month = 160 hours/month available
            const totalAvailableHours = 160;
            const occupancyRate = (totalReservedHours / totalAvailableHours) * 100;
            return {
                labName: lab.name,
                totalHours: totalAvailableHours,
                reservedHours: Math.round(totalReservedHours * 10) / 10,
                occupancyRate: Math.min(Math.round(occupancyRate * 10) / 10, 100)
            };
        });
        res.json(labUsage);
    }
    catch (error) {
        console.error('[STATS ERROR] getLabUsage:', error);
        res.status(500).json({ message: 'Error fetching lab usage' });
    }
};
exports.getLabUsage = getLabUsage;
/**
 * Get top consumed resources
 * Returns: top 10 most consumed resources
 */
const getTopResources = async (req, res) => {
    try {
        // Get all OUT transactions grouped by resource
        const transactions = await index_1.prisma.kardexTransaction.groupBy({
            by: ['resourceId'],
            where: {
                type: 'OUT'
            },
            _sum: {
                quantity: true
            },
            orderBy: {
                _sum: {
                    quantity: 'desc'
                }
            },
            take: 10
        });
        // Get resource details
        const topResources = await Promise.all(transactions.map(async (transaction) => {
            const resource = await index_1.prisma.resource.findUnique({
                where: { id: transaction.resourceId },
                select: {
                    name: true,
                    unitOfMeasure: true,
                    type: true
                }
            });
            return {
                resourceName: resource?.name || 'Unknown',
                totalConsumed: transaction._sum.quantity || 0,
                unit: resource?.unitOfMeasure || 'unidades',
                type: resource?.type || 'CONSUMABLE'
            };
        }));
        res.json(topResources);
    }
    catch (error) {
        console.error('[STATS ERROR] getTopResources:', error);
        res.status(500).json({ message: 'Error fetching top resources' });
    }
};
exports.getTopResources = getTopResources;
/**
 * Get resources with low stock
 * Returns: resources where totalStock <= minStock
 */
const getLowStockResources = async (req, res) => {
    try {
        const lowStockResources = await index_1.prisma.$queryRaw `
            SELECT 
                id,
                name,
                "totalStock",
                "minStock",
                "unitOfMeasure",
                ROUND(("totalStock"::numeric / NULLIF("minStock", 0)) * 100, 1) as "stockPercentage"
            FROM "Resource"
            WHERE type = 'CONSUMABLE'
            AND "totalStock" <= "minStock"
            ORDER BY "stockPercentage" ASC
        `;
        res.json(lowStockResources);
    }
    catch (error) {
        console.error('[STATS ERROR] getLowStockResources:', error);
        res.status(500).json({ message: 'Error fetching low stock resources' });
    }
};
exports.getLowStockResources = getLowStockResources;
/**
 * Get recent activity
 * Returns: last 20 activities (reservations, resources, users)
 */
const getRecentActivity = async (req, res) => {
    try {
        // Get recent reservations
        const recentReservations = await index_1.prisma.reservation.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                user: { select: { fullName: true, role: true } },
                lab: { select: { name: true } }
            }
        });
        // Get recent resources
        const recentResources = await index_1.prisma.resource.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, name: true, type: true, createdAt: true }
        });
        // Get recent users
        const recentUsers = await index_1.prisma.user.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, fullName: true, role: true, createdAt: true }
        });
        // Combine and format activities
        const activities = [
            ...recentReservations.map(r => ({
                id: `reservation-${r.id}`,
                type: 'RESERVATION',
                action: 'CREATED',
                description: `Reserva para ${r.lab.name}`,
                user: r.user,
                createdAt: r.createdAt,
                metadata: { status: r.status }
            })),
            ...recentResources.map(r => ({
                id: `resource-${r.id}`,
                type: 'RESOURCE',
                action: 'CREATED',
                description: `Recurso "${r.name}" agregado`,
                user: { fullName: 'Sistema', role: 'ADMIN' },
                createdAt: r.createdAt,
                metadata: { resourceType: r.type }
            })),
            ...recentUsers.map(u => ({
                id: `user-${u.id}`,
                type: 'USER',
                action: 'CREATED',
                description: `Nuevo usuario: ${u.fullName}`,
                user: { fullName: 'Sistema', role: 'ADMIN' },
                createdAt: u.createdAt,
                metadata: { role: u.role }
            }))
        ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 20);
        res.json(activities);
    }
    catch (error) {
        console.error('[STATS ERROR] getRecentActivity:', error);
        res.status(500).json({ message: 'Error fetching recent activity' });
    }
};
exports.getRecentActivity = getRecentActivity;
/**
 * Get calendar reservations for a specific month
 * Returns: reservations grouped by day
 */
const getCalendarReservations = async (req, res) => {
    try {
        const { month } = req.query; // Format: "2024-01"
        let startDate, endDate;
        if (month && typeof month === 'string') {
            const [year, monthNum] = month.split('-').map(Number);
            startDate = new Date(year, monthNum - 1, 1);
            endDate = new Date(year, monthNum, 0, 23, 59, 59);
        }
        else {
            // Default to current month
            const now = new Date();
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
        }
        const reservations = await index_1.prisma.reservation.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                lab: { select: { name: true } },
                user: { select: { fullName: true } }
            },
            orderBy: { date: 'asc' }
        });
        // Group by day
        const calendarData = new Map();
        reservations.forEach(reservation => {
            const dateKey = reservation.date.toISOString().split('T')[0];
            if (!calendarData.has(dateKey)) {
                calendarData.set(dateKey, {
                    date: dateKey,
                    count: 0,
                    reservations: []
                });
            }
            const dayData = calendarData.get(dateKey);
            dayData.count++;
            dayData.reservations.push({
                id: reservation.id,
                labName: reservation.lab.name,
                userName: reservation.user.fullName,
                startTime: reservation.startTime,
                endTime: reservation.endTime,
                status: reservation.status
            });
        });
        res.json(Array.from(calendarData.values()));
    }
    catch (error) {
        console.error('[STATS ERROR] getCalendarReservations:', error);
        res.status(500).json({ message: 'Error fetching calendar reservations' });
    }
};
exports.getCalendarReservations = getCalendarReservations;
/**
 * Get KPI indicators
 * Returns: approval rate, avg response time, occupancy rate, critical resources
 */
const getKPIs = async (req, res) => {
    try {
        // Total reservations
        const totalReservations = await index_1.prisma.reservation.count();
        // Approved reservations
        const approvedReservations = await index_1.prisma.reservation.count({
            where: { status: { in: ['APPROVED', 'COMPLETED'] } }
        });
        // Approval rate
        const approvalRate = totalReservations > 0
            ? Math.round((approvedReservations / totalReservations) * 100)
            : 0;
        // Average response time (time from creation to approval/rejection)
        const processedReservations = await index_1.prisma.reservation.findMany({
            where: {
                status: { in: ['APPROVED', 'REJECTED'] }
            },
            select: {
                createdAt: true,
                updatedAt: true
            }
        });
        const avgResponseTime = processedReservations.length > 0
            ? processedReservations.reduce((sum, r) => {
                const hours = (new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60);
                return sum + hours;
            }, 0) / processedReservations.length
            : 0;
        // Average occupancy rate (from lab usage)
        const labs = await index_1.prisma.lab.findMany({
            include: {
                reservations: {
                    where: { status: { in: ['APPROVED', 'COMPLETED'] } },
                    select: { startTime: true, endTime: true }
                }
            }
        });
        const avgOccupancyRate = labs.length > 0
            ? labs.reduce((sum, lab) => {
                const totalHours = lab.reservations.reduce((h, r) => {
                    return h + (new Date(r.endTime).getTime() - new Date(r.startTime).getTime()) / (1000 * 60 * 60);
                }, 0);
                return sum + Math.min((totalHours / 160) * 100, 100);
            }, 0) / labs.length
            : 0;
        // Critical resources rate
        const totalConsumables = await index_1.prisma.resource.count({
            where: { type: 'CONSUMABLE' }
        });
        const criticalResources = await index_1.prisma.$queryRaw `
            SELECT COUNT(*)::int as count
            FROM "Resource"
            WHERE type = 'CONSUMABLE'
            AND "totalStock" <= "minStock"
        `;
        const criticalResourcesRate = totalConsumables > 0
            ? Math.round((Number(criticalResources[0]?.count || 0) / totalConsumables) * 100)
            : 0;
        res.json({
            approvalRate,
            avgResponseTime: Math.round(avgResponseTime * 10) / 10,
            avgOccupancyRate: Math.round(avgOccupancyRate * 10) / 10,
            criticalResourcesRate
        });
    }
    catch (error) {
        console.error('[STATS ERROR] getKPIs:', error);
        res.status(500).json({ message: 'Error fetching KPIs' });
    }
};
exports.getKPIs = getKPIs;
/**
 * Get consumption by category
 * Returns: total consumption grouped by resource category
 */
const getConsumptionByCategory = async (req, res) => {
    try {
        const transactions = await index_1.prisma.kardexTransaction.findMany({
            where: { type: 'OUT' },
            include: {
                resource: {
                    select: { category: true }
                }
            }
        });
        // Group by category
        const categoryMap = new Map();
        transactions.forEach(t => {
            const category = t.resource.category || 'Sin categoría';
            categoryMap.set(category, (categoryMap.get(category) || 0) + t.quantity);
        });
        // Calculate total and percentages
        const total = Array.from(categoryMap.values()).reduce((sum, val) => sum + val, 0);
        const categoryData = Array.from(categoryMap.entries()).map(([category, consumed], index) => ({
            category,
            totalConsumed: consumed,
            percentage: total > 0 ? Math.round((consumed / total) * 100) : 0,
            color: getColorForIndex(index)
        })).sort((a, b) => b.totalConsumed - a.totalConsumed);
        res.json(categoryData);
    }
    catch (error) {
        console.error('[STATS ERROR] getConsumptionByCategory:', error);
        res.status(500).json({ message: 'Error fetching consumption by category' });
    }
};
exports.getConsumptionByCategory = getConsumptionByCategory;
// Helper function for colors
function getColorForIndex(index) {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];
    return colors[index % colors.length];
}
/**
 * Get reservation heatmap
 * Returns: matrix of day of week vs hour with reservation counts
 */
const getReservationHeatmap = async (req, res) => {
    try {
        const reservations = await index_1.prisma.reservation.findMany({
            where: {
                status: { in: ['APPROVED', 'COMPLETED'] }
            },
            select: {
                date: true,
                startTime: true
            }
        });
        // Create heatmap matrix
        const heatmapData = [];
        const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        reservations.forEach(r => {
            const dayOfWeek = new Date(r.date).getDay();
            const hour = new Date(r.startTime).getHours();
            heatmapData.push({
                day: days[dayOfWeek],
                hour,
                count: 1
            });
        });
        // Aggregate counts
        const aggregated = new Map();
        heatmapData.forEach(item => {
            const key = `${item.day}-${item.hour}`;
            aggregated.set(key, (aggregated.get(key) || 0) + 1);
        });
        const result = Array.from(aggregated.entries()).map(([key, count]) => {
            const [day, hour] = key.split('-');
            return { day, hour: parseInt(hour), count };
        });
        res.json(result);
    }
    catch (error) {
        console.error('[STATS ERROR] getReservationHeatmap:', error);
        res.status(500).json({ message: 'Error fetching reservation heatmap' });
    }
};
exports.getReservationHeatmap = getReservationHeatmap;
/**
 * Get active users statistics
 * Returns: top active users, new users, role distribution
 */
const getActiveUsers = async (req, res) => {
    try {
        // Top 10 most active users (by reservation count)
        const topUsers = await index_1.prisma.user.findMany({
            include: {
                _count: {
                    select: { reservations: true }
                }
            },
            orderBy: {
                reservations: {
                    _count: 'desc'
                }
            },
            take: 10
        });
        // New users this month
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const newUsers = await index_1.prisma.user.findMany({
            where: {
                createdAt: {
                    gte: monthStart
                }
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        });
        // Role distribution
        const roleDistribution = await index_1.prisma.user.groupBy({
            by: ['role'],
            _count: true
        });
        res.json({
            topUsers: topUsers.map(u => ({
                id: u.id,
                fullName: u.fullName,
                email: u.email,
                role: u.role,
                activityCount: u._count.reservations
            })),
            newUsers,
            roleDistribution: roleDistribution.map(r => ({
                role: r.role,
                count: r._count
            }))
        });
    }
    catch (error) {
        console.error('[STATS ERROR] getActiveUsers:', error);
        res.status(500).json({ message: 'Error fetching active users' });
    }
};
exports.getActiveUsers = getActiveUsers;
/**
 * Get cycle comparison
 * Returns: comparison of metrics across academic cycles
 */
const getCycleComparison = async (req, res) => {
    try {
        const cycles = await index_1.prisma.cycle.findMany({
            orderBy: { startDate: 'desc' },
            take: 5
        });
        const comparison = await Promise.all(cycles.map(async (cycle) => {
            const reservations = await index_1.prisma.reservation.count({
                where: { cycleId: cycle.id }
            });
            const consumption = await index_1.prisma.kardexTransaction.aggregate({
                where: {
                    type: 'OUT',
                    date: {
                        gte: cycle.startDate,
                        lte: cycle.endDate
                    }
                },
                _sum: { quantity: true }
            });
            const activeUsers = await index_1.prisma.reservation.findMany({
                where: { cycleId: cycle.id },
                distinct: ['userId'],
                select: { userId: true }
            });
            return {
                cycleName: cycle.name,
                reservations,
                consumption: consumption._sum.quantity || 0,
                activeUsers: activeUsers.length
            };
        }));
        res.json(comparison);
    }
    catch (error) {
        console.error('[STATS ERROR] getCycleComparison:', error);
        res.status(500).json({ message: 'Error fetching cycle comparison' });
    }
};
exports.getCycleComparison = getCycleComparison;
