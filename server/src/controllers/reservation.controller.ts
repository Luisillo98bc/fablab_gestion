import { Request, Response } from 'express';
import { prisma } from '../index';
import { sendReservationStatusEmail, sendNewReservationEmail } from '../services/email.service';
import { recordTransaction } from '../services/kardex.service';
import { createNotification } from './notification.controller';
import { notifyNewReservation } from '../services/notification.service';

export const createReservation = async (req: Request, res: Response) => {
    try {
        const { labId, date, startTime, endTime, course, nrc, teacherName, practiceTopic, groupMembers, resources } = req.body;

        const startDateTime = new Date(startTime);
        const endDateTime = new Date(endTime);
        const labIdNum = Number(labId);

        // Validate dates
        if (startDateTime >= endDateTime) {
            return res.status(400).json({ message: 'La hora de inicio debe ser anterior a la hora de fin' });
        }

        // Check for overlaps
        const existingReservation = await prisma.reservation.findFirst({
            where: {
                labId: labIdNum,
                status: { not: 'REJECTED' }, // Ignore rejected reservations
                AND: [
                    { startTime: { lt: endDateTime } },
                    { endTime: { gt: startDateTime } }
                ]
            }
        });

        if (existingReservation) {
            const conflictStart = new Date(existingReservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const conflictEnd = new Date(existingReservation.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return res.status(409).json({ message: `El laboratorio ya está reservado de ${conflictStart} a ${conflictEnd}` });
        }

        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }

        const userId = req.user.id;

        // Fetch active cycle
        const activeCycle = await prisma.cycle.findFirst({
            where: { status: 'ACTIVE' },
            orderBy: { startDate: 'desc' }
        });

        if (!activeCycle) {
            return res.status(400).json({ message: 'No hay un ciclo académico activo. Contacte al administrador.' });
        }

        // Check if lab is in maintenance
        const lab = await prisma.lab.findUnique({ where: { id: labIdNum } });
        if (lab && lab.isMaintenance) {
            return res.status(400).json({ message: 'El laboratorio está en mantenimiento y no puede ser reservado.' });
        }

        const reservation = await prisma.reservation.create({
            data: {
                userId: userId,
                labId: labIdNum,
                cycleId: activeCycle.id,
                date: new Date(date),
                startTime: startDateTime,
                endTime: endDateTime,
                course,
                nrc,
                teacherName,
                practiceTopic,
                groupMembers: groupMembers || [], // Use the variable from req.body which is already an array
                resources: {
                    create: resources ? resources.map((r: any) => ({
                        resourceId: Number(r.resourceId),
                        quantity: Number(r.quantity)
                    })) : []
                }
            },
            include: { user: true, lab: true }
        });

        // Send email to Admin (Using the sender email or a configured admin email)
        const adminEmail = process.env.SMTP_USER || 'admin@continental.edu.pe';
        await sendNewReservationEmail(adminEmail, reservation);

        // Send in-app notifications to all admins and technicians
        await notifyNewReservation(reservation);

        res.status(201).json(reservation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating reservation' });
    }
};

export const getMyReservations = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }

        const userId = req.user.id;
        const reservations = await prisma.reservation.findMany({
            where: { userId: userId },
            include: { user: true, lab: true, affidavit: true, resources: { include: { resource: true } } }
        });
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getAllReservations = async (req: Request, res: Response) => {
    // For Admin/Technician
    try {
        const reservations = await prisma.reservation.findMany({
            include: { user: true, lab: true, resources: { include: { resource: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

import { updateReservationStatusService } from '../services/reservation.service';

export const updateReservationStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status, rejectionReason, adminObservation } = req.body;

        if (!['APPROVED', 'REJECTED', 'COMPLETED'].includes(status)) {
            res.status(400).json({ message: 'Invalid status' });
            return;
        }

        if (status === 'REJECTED' && !rejectionReason) {
            res.status(400).json({ message: 'Rejection reason is required' });
            return;
        }

        if (status === 'COMPLETED' && !req.user) {
            return res.status(401).json({ message: 'Usuario no autenticado' });
        }

        // Call the service which handles transactions and logic
        const reservation = await updateReservationStatusService(
            Number(id),
            status,
            rejectionReason,
            req.user ? req.user.id : 0,
            adminObservation
        );

        if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

        // Email Sending Logic (Approved/Rejected only usually, but maybe Completed too?)
        if (status === 'APPROVED' || status === 'REJECTED') {
            await sendReservationStatusEmail(reservation.user.email, status, reservation, rejectionReason);

            // Send In-App Notification to User
            await createNotification(
                reservation.userId,
                `Reserva ${status === 'APPROVED' ? 'Aprobada' : 'Rechazada'}`,
                `Tu reserva para ${reservation.course} ha sido ${status === 'APPROVED' ? 'aprobada' : 'rechazada'}.`,
                'RESERVATION_UPDATE',
                `/dashboard/reservations`
            );

            // Group members logic...
            if (reservation.groupMembers && Array.isArray(reservation.groupMembers) && reservation.groupMembers.length > 0) {
                for (const member of reservation.groupMembers as any[]) {
                    if (member && member.email && member.email.includes('@')) {
                        await sendReservationStatusEmail(member.email, status, reservation, rejectionReason);
                    }
                }
            }
        }

        res.json(reservation);
    } catch (error: any) {
        console.error('Error updating reservation status:', error);
        res.status(400).json({ message: error.message || 'Error updating reservation status' });
    }
};

export const getReservationById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const reservation = await prisma.reservation.findUnique({
            where: { id: Number(id) },
            include: { user: true, lab: true, resources: { include: { resource: true } } }
        });

        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }
        res.json(reservation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const checkInReservation = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const reservation = await prisma.reservation.findUnique({
            where: { id: Number(id) }
        });

        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        if (reservation.status !== 'APPROVED') {
            return res.status(400).json({ message: 'Only approved reservations can check in' });
        }

        const updatedReservation = await prisma.reservation.update({
            where: { id: Number(id) },
            data: { entryTime: new Date() }
        });

        res.json(updatedReservation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error checking in' });
    }
};
export const updateReservationResources = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { resources } = req.body;

        if (!Array.isArray(resources)) {
            return res.status(400).json({ message: 'Resources must be an array' });
        }

        const updatedReservation = await prisma.reservation.update({
            where: { id: Number(id) },
            data: {
                resources: {
                    deleteMany: {},
                    create: resources.map((r: any) => ({
                        resourceId: Number(r.resourceId),
                        quantity: Number(r.quantity)
                    }))
                }
            },
            include: { resources: { include: { resource: true } } }
        });

        res.json(updatedReservation);
    } catch (error) {
        console.error('Error updating reservation resources:', error);
        res.status(500).json({ message: 'Error updating resources' });
    }
};
