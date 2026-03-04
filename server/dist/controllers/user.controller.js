"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.createUser = exports.getUserById = exports.getUsers = void 0;
const index_1 = require("../index");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const getUsers = async (req, res) => {
    try {
        const users = await index_1.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                dni: true,
                career: true,
                digitalSignature: true,
                createdAt: true,
                lab: { select: { id: true, name: true } }
            }
        });
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getUsers = getUsers;
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await index_1.prisma.user.findUnique({
            where: { id: Number(id) },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                dni: true,
                career: true,
                digitalSignature: true,
                createdAt: true,
                lab: { select: { id: true, name: true } }
            }
        });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getUserById = getUserById;
const createUser = async (req, res) => {
    try {
        const { email, password, fullName, role, dni, labId } = req.body;
        // Check if user exists
        const existing = await index_1.prisma.user.findUnique({ where: { email } });
        if (existing)
            return res.status(400).json({ message: 'User already exists' });
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await index_1.prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                role,
                dni,
                labId: labId ? Number(labId) : null
            }
        });
        res.status(201).json({ message: 'User created', userId: user.id });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.createUser = createUser;
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, fullName, role, dni, career, currentPassword, newPassword, labId } = req.body;
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }
        const requestingUser = req.user;
        // Allow if Admin OR if updating self
        if (requestingUser.role !== 'ADMIN' && requestingUser.id !== Number(id)) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        // Fetch current user to check password if needed
        const user = await index_1.prisma.user.findUnique({ where: { id: Number(id) } });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        const updateData = {
            email,
            fullName,
            role,
            dni,
            career,
            labId: labId ? Number(labId) : (labId === null ? null : undefined), // Allow clearing if null passed
            digitalSignature: req.body.digitalSignature
        };
        // Password Change Logic
        if (newPassword) {
            // If Admin is changing someone else's password, allow direct change (Reset)
            // If User is changing own password, REQUIRE currentPassword check
            if (requestingUser.role !== 'ADMIN' || requestingUser.id === Number(id)) {
                if (!currentPassword) {
                    return res.status(400).json({ message: 'Current password is required to set a new password' });
                }
                const isMatch = await bcryptjs_1.default.compare(currentPassword, user.password);
                if (!isMatch) {
                    return res.status(400).json({ message: 'Incorrect current password' });
                }
            }
            updateData.password = await bcryptjs_1.default.hash(newPassword, 10);
        }
        const updatedUser = await index_1.prisma.user.update({
            where: { id: Number(id) },
            data: updateData
        });
        // Don't return password
        const { password: _, ...userWithoutPassword } = updatedUser;
        res.json({ message: 'User updated', user: userWithoutPassword });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating user' });
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await index_1.prisma.user.delete({ where: { id: Number(id) } });
        res.json({ message: 'User deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting user' });
    }
};
exports.deleteUser = deleteUser;
