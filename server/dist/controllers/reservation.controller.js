"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReservationResources = exports.checkInReservation = exports.getReservationById = exports.updateReservationStatus = exports.getAllReservations = exports.getMyReservations = exports.createReservation = void 0;
const index_1 = require("../index");
const email_service_1 = require("../services/email.service");
const notification_controller_1 = require("./notification.controller");
const notification_service_1 = require("../services/notification.service");
const createReservation = async (req, res) => {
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
        const existingReservation = await index_1.prisma.reservation.findFirst({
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
        const activeCycle = await index_1.prisma.cycle.findFirst({
            where: { status: 'ACTIVE' },
            orderBy: { startDate: 'desc' }
        });
        if (!activeCycle) {
            return res.status(400).json({ message: 'No hay un ciclo académico activo. Contacte al administrador.' });
        }
        // Check if lab is in maintenance
        const lab = await index_1.prisma.lab.findUnique({ where: { id: labIdNum } });
        if (lab && lab.isMaintenance) {
            return res.status(400).json({ message: 'El laboratorio está en mantenimiento y no puede ser reservado.' });
        }
        const reservation = await index_1.prisma.reservation.create({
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
                    create: resources ? resources.map((r) => ({
                        resourceId: Number(r.resourceId),
                        quantity: Number(r.quantity)
                    })) : []
                }
            },
            include: { user: true, lab: true }
        });
        // Send email to Admin (Using the sender email or a configured admin email)
        const adminEmail = process.env.SMTP_USER || 'admin@continental.edu.pe';
        await (0, email_service_1.sendNewReservationEmail)(adminEmail, reservation);
        // Send in-app notifications to all admins and technicians
        await (0, notification_service_1.notifyNewReservation)(reservation);
        res.status(201).json(reservation);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating reservation' });
    }
};
exports.createReservation = createReservation;
const getMyReservations = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }
        const userId = req.user.id;
        const reservations = await index_1.prisma.reservation.findMany({
            where: { userId: userId },
            include: { user: true, lab: true, affidavit: true, resources: { include: { resource: true } } }
        });
        res.json(reservations);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getMyReservations = getMyReservations;
const getAllReservations = async (req, res) => {
    // For Admin/Technician
    try {
        const reservations = await index_1.prisma.reservation.findMany({
            include: { user: true, lab: true, resources: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(reservations);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getAllReservations = getAllReservations;
const reservation_service_1 = require("../services/reservation.service");
const updateReservationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, rejectionReason } = req.body;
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
        const reservation = await (0, reservation_service_1.updateReservationStatusService)(Number(id), status, rejectionReason, req.user ? req.user.id : 0);
        if (!reservation)
            return res.status(404).json({ message: 'Reservation not found' });
        // Email Sending Logic (Approved/Rejected only usually, but maybe Completed too?)
        if (status === 'APPROVED' || status === 'REJECTED') {
            await (0, email_service_1.sendReservationStatusEmail)(reservation.user.email, status, reservation, rejectionReason);
            // Send In-App Notification to User
            await (0, notification_controller_1.createNotification)(reservation.userId, `Reserva ${status === 'APPROVED' ? 'Aprobada' : 'Rechazada'}`, `Tu reserva para ${reservation.course} ha sido ${status === 'APPROVED' ? 'aprobada' : 'rechazada'}.`, 'RESERVATION_UPDATE', `/dashboard/reservations`);
            // Group members logic...
            if (reservation.groupMembers && reservation.groupMembers.length > 0) {
                for (const email of reservation.groupMembers) {
                    if (email.includes('@')) {
                        await (0, email_service_1.sendReservationStatusEmail)(email, status, reservation, rejectionReason);
                    }
                }
            }
        }
        res.json(reservation);
    }
    catch (error) {
        console.error('Error updating reservation status:', error);
        res.status(400).json({ message: error.message || 'Error updating reservation status' });
    }
};
exports.updateReservationStatus = updateReservationStatus;
const getReservationById = async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await index_1.prisma.reservation.findUnique({
            where: { id: Number(id) },
            include: { user: true, lab: true, resources: { include: { resource: true } } }
        });
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }
        res.json(reservation);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getReservationById = getReservationById;
const checkInReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await index_1.prisma.reservation.findUnique({
            where: { id: Number(id) }
        });
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }
        if (reservation.status !== 'APPROVED') {
            return res.status(400).json({ message: 'Only approved reservations can check in' });
        }
        const updatedReservation = await index_1.prisma.reservation.update({
            where: { id: Number(id) },
            data: { entryTime: new Date() }
        });
        res.json(updatedReservation);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error checking in' });
    }
};
exports.checkInReservation = checkInReservation;
const updateReservationResources = async (req, res) => {
    try {
        const { id } = req.params;
        const { resources } = req.body;
        if (!Array.isArray(resources)) {
            return res.status(400).json({ message: 'Resources must be an array' });
        }
        const updatedReservation = await index_1.prisma.reservation.update({
            where: { id: Number(id) },
            data: {
                resources: {
                    deleteMany: {},
                    create: resources.map((r) => ({
                        resourceId: Number(r.resourceId),
                        quantity: Number(r.quantity)
                    }))
                }
            },
            include: { resources: { include: { resource: true } } }
        });
        res.json(updatedReservation);
    }
    catch (error) {
        console.error('Error updating reservation resources:', error);
        res.status(500).json({ message: 'Error updating resources' });
    }
};
exports.updateReservationResources = updateReservationResources;
