"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCycle = exports.updateCycle = exports.getActiveCycle = exports.getAllCycles = exports.createCycle = void 0;
const index_1 = require("../index");
const createCycle = async (req, res) => {
    try {
        const { name, startDate, endDate, status } = req.body;
        const cycle = await index_1.prisma.cycle.create({
            data: {
                name,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                status: status || 'ACTIVE'
            }
        });
        res.status(201).json(cycle);
    }
    catch (error) {
        console.error(error);
        if (error.code === 'P2002') {
            return res.status(409).json({ message: 'El nombre del ciclo ya existe' });
        }
        res.status(500).json({ message: 'Error creating cycle' });
    }
};
exports.createCycle = createCycle;
const getAllCycles = async (req, res) => {
    try {
        const cycles = await index_1.prisma.cycle.findMany({
            orderBy: { startDate: 'desc' }
        });
        res.json(cycles);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching cycles' });
    }
};
exports.getAllCycles = getAllCycles;
const getActiveCycle = async (req, res) => {
    try {
        const cycle = await index_1.prisma.cycle.findFirst({
            where: { status: 'ACTIVE' },
            orderBy: { startDate: 'desc' }
        });
        res.json(cycle);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching active cycle' });
    }
};
exports.getActiveCycle = getActiveCycle;
const updateCycle = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, startDate, endDate, status } = req.body;
        const cycle = await index_1.prisma.cycle.update({
            where: { id: Number(id) },
            data: {
                name,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                status
            }
        });
        res.json(cycle);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating cycle' });
    }
};
exports.updateCycle = updateCycle;
const deleteCycle = async (req, res) => {
    try {
        const { id } = req.params;
        await index_1.prisma.cycle.delete({ where: { id: Number(id) } });
        res.json({ message: 'Cycle deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting cycle' });
    }
};
exports.deleteCycle = deleteCycle;
