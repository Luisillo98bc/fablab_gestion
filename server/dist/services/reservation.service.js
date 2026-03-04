"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReservationStatusService = void 0;
const index_1 = require("../index");
const kardex_service_1 = require("./kardex.service");
const updateReservationStatusService = async (id, status, rejectionReason, userId) => {
    if (status === 'COMPLETED') {
        return await index_1.prisma.$transaction(async (tx) => {
            const reservation = await tx.reservation.update({
                where: { id },
                data: { status },
                include: { user: true, lab: true, resources: { include: { resource: true } } }
            });
            for (const resItem of reservation.resources) {
                if (resItem.resource.type === 'CONSUMABLE') {
                    // Lock the resource for update by decrementing safely
                    await tx.resource.update({
                        where: { id: resItem.resourceId },
                        data: {
                            totalStock: {
                                decrement: resItem.quantity
                            }
                        }
                    });
                    // Record the Kardex movement inside the same transaction
                    await (0, kardex_service_1.recordTransaction)(resItem.resourceId, 'OUT', resItem.quantity, userId, `Reserva Finalizada #${id}`, id, tx);
                }
            }
            return reservation;
        });
    }
    // For APPROVED or REJECTED status
    return await index_1.prisma.reservation.update({
        where: { id },
        data: {
            status: status,
            rejectionReason: status === 'REJECTED' ? rejectionReason : null,
        },
        include: { user: true, lab: true, resources: { include: { resource: true } } }
    });
};
exports.updateReservationStatusService = updateReservationStatusService;
