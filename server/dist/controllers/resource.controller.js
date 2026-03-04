"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteResource = exports.updateResource = exports.createResource = exports.getResources = void 0;
const index_1 = require("../index");
const kardex_service_1 = require("../services/kardex.service");
const getResources = async (req, res) => {
    try {
        const { labId } = req.query;
        let whereClause = {};
        if (labId) {
            whereClause = {
                OR: [
                    { labId: Number(labId) },
                    { labId: null } // Always include global resources
                ]
            };
        }
        const resources = await index_1.prisma.resource.findMany({
            where: whereClause
        });
        res.json(resources);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching resources' });
    }
};
exports.getResources = getResources;
const createResource = async (req, res) => {
    try {
        const { name, description, totalStock, labId, type, status, category, brand, model, series, patrimonyCode, observation, unitOfMeasure, minStock } = req.body;
        const resource = await index_1.prisma.resource.create({
            data: {
                name,
                description,
                totalStock: Number(totalStock),
                labId: labId ? Number(labId) : null,
                type: type || 'CONSUMABLE',
                status: status || 'AVAILABLE',
                // New fields
                category,
                brand,
                model,
                series,
                patrimonyCode,
                observation,
                unitOfMeasure,
                minStock: minStock ? Number(minStock) : 5
            }
        });
        // Record Kardex IN
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }
        const userId = req.user.id;
        if (type !== 'EQUIPMENT') { // Only track consumables strictly? Or all? User wanted everything in Kardex? 
            // Usually Consumables. But "History" might be useful for equipment too (audit).
            // Let's record all for now, or adhere to "Consumable" logic.
            // The "Stock" for equipment is usually 1 or small.
            // Let's record ALL.
            await (0, kardex_service_1.recordTransaction)(resource.id, 'IN', resource.totalStock, userId, 'Stock Inicial');
        }
        res.status(201).json(resource);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating resource' });
    }
};
exports.createResource = createResource;
const updateResource = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, totalStock, labId, type, status, category, brand, model, series, patrimonyCode, observation, unitOfMeasure, minStock } = req.body;
        // Fetch old stock first
        const oldResource = await index_1.prisma.resource.findUnique({ where: { id: Number(id) } });
        const resource = await index_1.prisma.resource.update({
            where: { id: Number(id) },
            data: {
                name,
                description,
                totalStock: Number(totalStock),
                labId: labId ? Number(labId) : null,
                type,
                status,
                // New fields
                category,
                brand,
                model,
                series,
                patrimonyCode,
                observation,
                unitOfMeasure,
                minStock: minStock !== undefined ? Number(minStock) : undefined
            }
        });
        // Record Adjustment
        if (oldResource && resource.totalStock !== oldResource.totalStock) {
            const diff = resource.totalStock - oldResource.totalStock;
            if (!req.user) {
                return res.status(401).json({ message: 'No autenticado' });
            }
            const userId = req.user.id;
            await (0, kardex_service_1.recordTransaction)(resource.id, 'ADJUSTMENT', diff, userId, 'Ajuste Manual de Stock');
        }
        res.json(resource);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating resource' });
    }
};
exports.updateResource = updateResource;
const deleteResource = async (req, res) => {
    try {
        const { id } = req.params;
        await index_1.prisma.resource.delete({ where: { id: Number(id) } });
        res.json({ message: 'Resource deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting resource' });
    }
};
exports.deleteResource = deleteResource;
