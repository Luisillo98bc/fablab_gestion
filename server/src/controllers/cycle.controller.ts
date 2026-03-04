import { Request, Response } from 'express';
import { prisma } from '../index';

export const createCycle = async (req: Request, res: Response) => {
    try {
        const { name, startDate, endDate, status } = req.body;

        const cycle = await prisma.cycle.create({
            data: {
                name,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                status: status || 'ACTIVE'
            }
        });

        res.status(201).json(cycle);
    } catch (error: any) {
        console.error(error);
        if (error.code === 'P2002') {
            return res.status(409).json({ message: 'El nombre del ciclo ya existe' });
        }
        res.status(500).json({ message: 'Error creating cycle' });
    }
};

export const getAllCycles = async (req: Request, res: Response) => {
    try {
        const cycles = await prisma.cycle.findMany({
            orderBy: { startDate: 'desc' }
        });
        res.json(cycles);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching cycles' });
    }
};

export const getActiveCycle = async (req: Request, res: Response) => {
    try {
        const cycle = await prisma.cycle.findFirst({
            where: { status: 'ACTIVE' },
            orderBy: { startDate: 'desc' }
        });
        res.json(cycle);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching active cycle' });
    }
};

export const updateCycle = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, startDate, endDate, status } = req.body;

        const cycle = await prisma.cycle.update({
            where: { id: Number(id) },
            data: {
                name,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                status
            }
        });

        res.json(cycle);
    } catch (error) {
        res.status(500).json({ message: 'Error updating cycle' });
    }
};

export const deleteCycle = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.cycle.delete({ where: { id: Number(id) } });
        res.json({ message: 'Cycle deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting cycle' });
    }
};
