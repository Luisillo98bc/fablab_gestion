"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getServiceSheetById = exports.getServiceSheets = exports.createServiceSheet = void 0;
const index_1 = require("../index");
const createServiceSheet = async (req, res) => {
    try {
        const { reservationId, observations, resourcesReturned, technicianSignature, studentSignature } = req.body;
        // @ts-ignore
        const technicianId = req.user?.id;
        if (!reservationId || !technicianSignature || !studentSignature) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        // Verify reservation exists and is possibly APPROVED or whatever status implies it happened
        const reservation = await index_1.prisma.reservation.findUnique({
            where: { id: Number(reservationId) },
            include: { resources: { include: { resource: true } } }
        });
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }
        const sheet = await index_1.prisma.serviceSheet.create({
            data: {
                reservationId: Number(reservationId),
                technicianId: Number(technicianId),
                observations,
                resourcesReturned: resourcesReturned ?? true,
                technicianSignature,
                studentSignature
            }
        });
        // Subtract stock for CONSUMABLE resources
        const reservationResources = await index_1.prisma.reservationResource.findMany({
            where: { reservationId: Number(reservationId) },
            include: { resource: true }
        });
        for (const rr of reservationResources) {
            if (rr.resource.type === 'CONSUMABLE') {
                await index_1.prisma.resource.update({
                    where: { id: rr.resourceId },
                    data: { totalStock: { decrement: rr.quantity } }
                });
            }
        }
        // Optionally update reservation status to COMPLETED
        await index_1.prisma.reservation.update({
            where: { id: Number(reservationId) },
            data: { status: 'COMPLETED' }
        });
        res.status(201).json(sheet);
    }
    catch (error) {
        console.error('Error creating service sheet:', error);
        res.status(500).json({ message: 'Error creating service sheet' });
    }
};
exports.createServiceSheet = createServiceSheet;
const getServiceSheets = async (req, res) => {
    try {
        const sheets = await index_1.prisma.serviceSheet.findMany({
            include: {
                reservation: {
                    include: {
                        user: { select: { fullName: true, email: true } },
                        lab: { select: { name: true } }
                    }
                },
                technician: { select: { fullName: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(sheets);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching service sheets' });
    }
};
exports.getServiceSheets = getServiceSheets;
const getServiceSheetById = async (req, res) => {
    try {
        const { id } = req.params;
        const sheet = await index_1.prisma.serviceSheet.findUnique({
            where: { id: Number(id) },
            include: {
                reservation: {
                    include: {
                        user: true,
                        lab: true,
                        resources: { include: { resource: true } }
                    }
                },
                technician: true
            }
        });
        if (!sheet)
            return res.status(404).json({ message: 'Sheet not found' });
        res.json(sheet);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching service sheet' });
    }
};
exports.getServiceSheetById = getServiceSheetById;
