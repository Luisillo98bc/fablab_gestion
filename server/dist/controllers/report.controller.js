"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCycleReport = void 0;
const index_1 = require("../index");
const getCycleReport = async (req, res) => {
    try {
        const { cycleId } = req.params;
        const cycle = await index_1.prisma.cycle.findUnique({
            where: { id: Number(cycleId) }
        });
        if (!cycle) {
            return res.status(404).json({ message: 'Cycle not found' });
        }
        const reservations = await index_1.prisma.reservation.findMany({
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
        const labUsage = {};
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
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error generating report' });
    }
};
exports.getCycleReport = getCycleReport;
