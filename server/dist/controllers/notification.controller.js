"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotification = exports.markAllAsRead = exports.markAsRead = exports.getNotifications = void 0;
const index_1 = require("../index");
const getNotifications = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }
        const userId = req.user.id;
        const notifications = await index_1.prisma.notification.findMany({
            where: { userId: Number(userId) },
            orderBy: { createdAt: 'desc' },
            take: 20
        });
        res.json(notifications);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching notifications' });
    }
};
exports.getNotifications = getNotifications;
const markAsRead = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }
        const { id } = req.params;
        const userId = req.user.id;
        await index_1.prisma.notification.updateMany({
            where: {
                id: Number(id),
                userId: Number(userId) // Security check
            },
            data: { isRead: true }
        });
        res.json({ message: 'Marked as read' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating notification' });
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }
        const userId = req.user.id;
        await index_1.prisma.notification.updateMany({
            where: { userId: Number(userId), isRead: false },
            data: { isRead: true }
        });
        res.json({ message: 'All marked as read' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating notifications' });
    }
};
exports.markAllAsRead = markAllAsRead;
// Internal Helper
const createNotification = async (userId, title, message, type, link) => {
    try {
        await index_1.prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
                link
            }
        });
    }
    catch (error) {
        console.error('Error sending notification:', error);
    }
};
exports.createNotification = createNotification;
