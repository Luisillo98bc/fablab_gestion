"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAffidavit = exports.getAffidavitByReservation = void 0;
const index_1 = require("../index");
const getAffidavitByReservation = async (req, res) => {
    try {
        const { reservationId } = req.params;
        const affidavit = await index_1.prisma.affidavit.findUnique({
            where: { reservationId: Number(reservationId) }
        });
        if (!affidavit) {
            // If doesn't exist, we might return 404 or just null, 
            // but effectively we might want to return the info needed to create one.
            return res.status(404).json({ message: 'No se encontró declaración jurada para esta reserva' });
        }
        res.json(affidavit);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching affidavit' });
    }
};
exports.getAffidavitByReservation = getAffidavitByReservation;
const createAffidavit = async (req, res) => {
    try {
        const { reservationId, content, studentSignatures } = req.body;
        // @ts-ignore
        const userId = req.user.id;
        const ipAddress = req.ip || req.socket.remoteAddress;
        // Verify reservation belongs to user or user is admin?
        const reservation = await index_1.prisma.reservation.findUnique({
            where: { id: Number(reservationId) }
        });
        if (!reservation) {
            return res.status(404).json({ message: 'Reserva no encontrada' });
        }
        // Check if already exists
        const existing = await index_1.prisma.affidavit.findUnique({
            where: { reservationId: Number(reservationId) }
        });
        if (existing) {
            return res.status(400).json({ message: 'La declaración jurada ya ha sido firmada' });
        }
        const affidavit = await index_1.prisma.affidavit.create({
            data: {
                reservationId: Number(reservationId),
                content,
                studentSignatures,
                ipAddress: typeof ipAddress === 'string' ? ipAddress : 'unknown'
                // teacherSignature can be updated later
            }
        });
        res.status(201).json(affidavit);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error signing affidavit' });
    }
};
exports.createAffidavit = createAffidavit;
