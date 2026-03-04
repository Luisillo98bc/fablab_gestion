import { prisma } from '../index';
import { AppError } from '../utils/AppError';
import { recordTransaction } from './kardex.service';

export const updateReservationStatusService = async (id: number, status: string, rejectionReason: string | null, userId: number, adminObservation?: string) => {
    if (status === 'COMPLETED') {
        return await prisma.$transaction(async (tx) => {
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
                    await recordTransaction(
                        resItem.resourceId,
                        'OUT',
                        resItem.quantity,
                        userId,
                        `Reserva Finalizada #${id}`,
                        id,
                        tx
                    );
                }
            }

            return reservation;
        });
    }

    // For APPROVED or REJECTED status
    return await prisma.reservation.update({
        where: { id },
        data: {
            status: status as any,
            rejectionReason: status === 'REJECTED' ? rejectionReason : null,
            adminObservation: adminObservation || null,
        },
        include: { user: true, lab: true, resources: { include: { resource: true } } }
    });
};
