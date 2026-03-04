"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteLab = exports.updateLab = exports.createLab = exports.getLabs = void 0;
const index_1 = require("../index");
const getLabs = async (req, res) => {
    try {
        const labs = await index_1.prisma.lab.findMany({
            include: { _count: { select: { reservations: true } } }
        });
        res.json(labs);
    }
    catch (error) {
        console.error('Error in getLabs:', error);
        res.status(500).json({ message: 'Error fetching labs' });
    }
};
exports.getLabs = getLabs;
const createLab = async (req, res) => {
    try {
        const { name, code, location, description, capacity, imageUrl, isMaintenance } = req.body;
        const lab = await index_1.prisma.lab.create({
            data: {
                name,
                code,
                location,
                description,
                capacity: Number(capacity),
                imageUrl,
                isMaintenance: isMaintenance || false
            }
        });
        res.status(201).json(lab);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating lab' });
    }
};
exports.createLab = createLab;
const updateLab = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, code, location, description, capacity, imageUrl, isMaintenance } = req.body;
        const lab = await index_1.prisma.lab.update({
            where: { id: Number(id) },
            data: {
                name,
                code,
                location,
                description,
                capacity: Number(capacity),
                imageUrl,
                isMaintenance
            }
        });
        res.json(lab);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating lab' });
    }
};
exports.updateLab = updateLab;
const deleteLab = async (req, res) => {
    try {
        const { id } = req.params;
        await index_1.prisma.lab.delete({ where: { id: Number(id) } });
        res.json({ message: 'Lab deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting lab' });
    }
};
exports.deleteLab = deleteLab;
