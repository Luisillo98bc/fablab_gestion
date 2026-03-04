"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordTransaction = void 0;
const index_1 = require("../index");
const notification_service_1 = require("./notification.service");
const recordTransaction = async (resourceId, type, quantity, userId, description, relatedReservationId, tx // Optional prisma transaction client
) => {
    // Determine the prisma client to use (transaction or global)
    const client = tx || index_1.prisma;
    // Get current stock
    const resource = await client.resource.findUnique({
        where: { id: resourceId }
    });
    if (!resource) {
        throw new Error(`Resource ${resourceId} not found`);
    }
    let balanceAfter = resource.totalStock;
    // Note: We assume the stock update happens elsewhere (e.g. in reservation controller) OR we do it here.
    // For consistency with existing logic where reservation controller already decrements stock,
    // we should just record the balance. 
    // HOWEVER, for a true Kardex, this service should ideally handle the update to ensure consistency.
    // Given the existing 'updateReservationStatus' does the decrement logic manually, 
    // we should just calculate what the balance IS/WILL BE.
    // If this is called AFTER the stock update, resource.totalStock is already updated.
    // If this is called AS PART of the transaction that updates stock, we need to be careful.
    // Let's assume this is called *during* the transaction that modifies the stock.
    // For 'OUT' (Consumption), stock decreases.
    // For 'IN' (Purchase), stock increases.
    // For 'ADJUSTMENT', it depends.
    // Strategy: Just record the snapshot. The caller is responsible for ensuring the stock is updated correctly.
    // We will trust the resource.totalStock is the "current" stock at the moment of recording.
    // If called inside a transaction which updated the stock *before* this call, then findUnique returns the updated stock.
    await client.kardexTransaction.create({
        data: {
            resourceId,
            type,
            quantity,
            balanceAfter: resource.totalStock, // The stock at this moment
            userId,
            description,
            relatedReservationId
        }
    });
    // Check for low stock and notify admins if needed
    if (type === 'OUT' || type === 'ADJUSTMENT') {
        await (0, notification_service_1.checkLowStockAndNotify)(resource, client);
    }
};
exports.recordTransaction = recordTransaction;
