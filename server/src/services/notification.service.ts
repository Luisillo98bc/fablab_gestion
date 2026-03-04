import { prisma } from '../index';

/**
 * Get all admin users
 */
export const getAdminUsers = async () => {
    return await prisma.user.findMany({
        where: { role: 'ADMIN' }
    });
};

/**
 * Get all admin and technician users
 */
export const getAdminAndTechUsers = async () => {
    return await prisma.user.findMany({
        where: {
            role: { in: ['ADMIN', 'TECHNICIAN'] }
        }
    });
};

/**
 * Create notification for low stock
 */
export const notifyLowStock = async (resource: any, client?: any) => {
    try {
        const prismaClient = client || prisma;

        // Get all admin users
        const admins = await getAdminUsers();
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
    } catch (error) {
        console.error('[NOTIFICATION ERROR] Failed to create low stock notification:', error);
    }
};

/**
 * Create notification for new reservation
 */
export const notifyNewReservation = async (reservation: any) => {
    try {
        // Get all admin and technician users
        const users = await getAdminAndTechUsers();
        console.log(`[NOTIFICATION] Found ${users.length} users (admin/tech) for new reservation notification`);

        // Create notification for each user
        for (const user of users) {
            const notification = await prisma.notification.create({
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
    } catch (error) {
        console.error('[NOTIFICATION ERROR] Failed to create new reservation notification:', error);
    }
};

/**
 * Check if resource stock is low and notify admins
 */
export const checkLowStockAndNotify = async (resource: any, client?: any) => {
    const prismaClient = client || prisma;

    // Only check for consumables
    if (resource.type !== 'CONSUMABLE') {
        return;
    }

    // Check if stock is below minimum
    if (resource.totalStock <= resource.minStock) {
        await notifyLowStock(resource, prismaClient);
    }
};
