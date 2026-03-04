import { Request, Response } from 'express';
import { prisma } from '../index';

export const getLabs = async (req: Request, res: Response) => {
    try {
        const labs = await prisma.lab.findMany({
            include: { _count: { select: { reservations: true } } }
        });
        res.json(labs);
    } catch (error) {
        console.error('Error in getLabs:', error);
        res.status(500).json({ message: 'Error fetching labs' });
    }
};

export const createLab = async (req: Request, res: Response) => {
    try {
        const { name, code, location, description, capacity, imageUrl, isMaintenance } = req.body;
        const lab = await prisma.lab.create({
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
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating lab' });
    }
};

export const updateLab = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, code, location, description, capacity, imageUrl, isMaintenance } = req.body;
        const lab = await prisma.lab.update({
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
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating lab' });
    }
};

export const deleteLab = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.lab.delete({ where: { id: Number(id) } });
        res.json({ message: 'Lab deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting lab' });
    }
};
