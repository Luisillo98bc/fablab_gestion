"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTransaction = exports.getKardexHistory = void 0;
const index_1 = require("../index");
const kardex_service_1 = require("../services/kardex.service");
const getKardexHistory = async (req, res) => {
    try {
        const history = await index_1.prisma.kardexTransaction.findMany({
            include: {
                resource: true,
                user: true,
                reservation: {
                    select: {
                        id: true,
                        course: true,
                        startTime: true
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });
        res.json(history);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching kardex history' });
    }
};
exports.getKardexHistory = getKardexHistory;
const createTransaction = async (req, res) => {
    try {
        const { resourceId, type, quantity, description } = req.body;
        // @ts-ignore
        const userId = req.user.id;
        await index_1.prisma.$transaction(async (tx) => {
            // 1. Calculate new stock
            const resource = await tx.resource.findUnique({ where: { id: Number(resourceId) } });
            if (!resource)
                throw new Error('Resource not found');
            let newStock = resource.totalStock;
            if (type === 'IN') {
                newStock += Number(quantity);
            }
            else if (type === 'OUT') {
                if (resource.totalStock < Number(quantity)) {
                    throw new Error('Insufficient stock');
                }
                newStock -= Number(quantity);
            }
            else if (type === 'ADJUSTMENT') {
                // For adjustment, quantity is the NEW absolute stock? Or the difference?
                // Let's assume quantity is the difference (positive or negative) OR user sends the new total?
                // Standard convention: Adjustment usually implies setting strict value or adding/subtracting correction.
                // Given the simple UI request, usually "Adjustment" might mean "Remove damaged" (OUT) or "Found extra" (IN).
                // But if type is explicitly ADJUSTMENT, let's treat quantity as the DELTA.
                newStock += Number(quantity);
            }
            // 2. Update Resource
            await tx.resource.update({
                where: { id: resource.id },
                data: { totalStock: newStock }
            });
            // 3. Record Transaction
            // recordTransaction fetches the resource again to get balance. Since we are in tx, it should see the update?
            // Wait, recordTransaction uses `tx || prisma`. If we pass `tx`, it uses that.
            // But recordTransaction finds the resource to get properties.
            await (0, kardex_service_1.recordTransaction)(resource.id, type, Number(quantity), userId, description, undefined, tx);
        });
        res.status(201).json({ message: 'Transaction recorded' });
    }
    catch (error) {
        console.error(error);
        res.status(400).json({ message: error.message || 'Error creating transaction' });
    }
};
exports.createTransaction = createTransaction;
