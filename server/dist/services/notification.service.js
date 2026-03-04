"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkLowStockAndNotify = exports.notifyNewReservation = exports.notifyLowStock = exports.getAdminAndTechUsers = exports.getAdminUsers = void 0;
const index_1 = require("../index");
/**
 * Get all admin users
 */
const getAdminUsers = async () => {
    return await index_1.prisma.user.findMany({
        where: { role: 'ADMIN' }
    });
};
exports.getAdminUsers = getAdminUsers;
/**
 * Get all admin and technician users
 */
const getAdminAndTechUsers = async () => {
    return await index_1.prisma.user.findMany({
        where: {
            role: { in: ['ADMIN', 'TECHNICIAN'] }
        }
    });
};
exports.getAdminAndTechUsers = getAdminAndTechUsers;
/**
 * Create notification for low stock
 */
const notifyLowStock = async (resource, client) => {
    try {
        const prismaClient = client || index_1.prisma;
        // Get all admin users
        const admins = await (0, exports.getAdminUsers)();
        console.log(`[NOTIFICATION] Found ${admins.length} admin users for low stock notification`);
        // Create notification for each admin
        for (const admin of admins) {
            const notification = await prismaClient.notification.create({
                data: {
                    userId: admin.id,
                    title: '⚠️ Stock Bajo',
                    message: `El recurso "${resource.name}" tiene stock bajo (${resource.totalStock} ${resource.unitOfMeasure || 'unidades'}). Mínimo requerido: ${resource.minStock}`,
                    type: 'LOW_STOCK',
                    link: '/dashboard/resources'
                }
            });
            console.log(`[NOTIFICATION] Created low stock notification ID: ${notification.id} for user: ${admin.email}`);
        }
    }
    catch (error) {
        console.error('[NOTIFICATION ERROR] Failed to create low stock notification:', error);
    }
};
exports.notifyLowStock = notifyLowStock;
/**
 * Create notification for new reservation
 */
const notifyNewReservation = async (reservation) => {
    try {
        // Get all admin and technician users
        const users = await (0, exports.getAdminAndTechUsers)();
        console.log(`[NOTIFICATION] Found ${users.length} users (admin/tech) for new reservation notification`);
        // Create notification for each user
        for (const user of users) {
            const notification = await index_1.prisma.notification.create({
                data: {
                    userId: user.id,
                    title: '📋 Nueva Reserva Pendiente',
                    message: `${reservation.user.fullName} ha solicitado reserva para ${reservation.lab.name} el ${new Date(reservation.date).toLocaleDateString('es-ES')}`,
                    type: 'NEW_RESERVATION',
                    link: '/dashboard/reservations'
                }
            });
            console.log(`[NOTIFICATION] Created new reservation notification ID: ${notification.id} for user: ${user.email}`);
        }
    }
    catch (error) {
        console.error('[NOTIFICATION ERROR] Failed to create new reservation notification:', error);
    }
};
exports.notifyNewReservation = notifyNewReservation;
/**
 * Check if resource stock is low and notify admins
 */
const checkLowStockAndNotify = async (resource, client) => {
    const prismaClient = client || index_1.prisma;
    // Only check for consumables
    if (resource.type !== 'CONSUMABLE') {
        return;
    }
    // Check if stock is below minimum
    if (resource.totalStock <= resource.minStock) {
        await (0, exports.notifyLowStock)(resource, prismaClient);
    }
};
exports.checkLowStockAndNotify = checkLowStockAndNotify;
