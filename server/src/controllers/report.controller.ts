import { Request, Response } from 'express';
import { prisma } from '../index';

export const getCycleReport = async (req: Request, res: Response) => {
    try {
        const { cycleId } = req.params;

        const cycle = await prisma.cycle.findUnique({
            where: { id: Number(cycleId) }
        });

        if (!cycle) {
            return res.status(404).json({ message: 'Cycle not found' });
        }

        const reservations = await prisma.reservation.findMany({
            where: {
                cycleId: Number(cycleId),
                status: 'COMPLETED'
            },
            include: {
                lab: true,
                user: true
            }
        });

        // Calculate metrics
        const totalReservations = reservations.length;
        const distinctStudents = new Set(reservations.map(r => r.userId)).size;

        let totalHours = 0;
        const labUsage: Record<string, number> = {};

        reservations.forEach(r => {
            const start = new Date(r.startTime).getTime();
            const end = new Date(r.endTime).getTime();
            const durationHours = (end - start) / (1000 * 60 * 60);

            totalHours += durationHours;

            if (!labUsage[r.lab.name]) {
                labUsage[r.lab.name] = 0;
            }
            labUsage[r.lab.name] += durationHours;
        });

        const report = {
            cycle: cycle.name,
            period: `${new Date(cycle.startDate).toLocaleDateString()} - ${new Date(cycle.endDate).toLocaleDateString()}`,
            totalReservations,
            totalStudentsServed: distinctStudents,
            totalHoursOfUse: totalHours.toFixed(2),
            labUsageHours: labUsage,
            reservationsList: reservations.map(r => ({
                date: r.date,
                lab: r.lab.name,
                user: r.user.fullName,
                course: r.course,
                hours: ((new Date(r.endTime).getTime() - new Date(r.startTime).getTime()) / (1000 * 60 * 60)).toFixed(2)
            }))
        };

        res.json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error generating report' });
    }
};
