"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.logout = exports.login = exports.register = exports.googleLogin = void 0;
const index_1 = require("../index");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const google_auth_library_1 = require("google-auth-library");
const client = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const googleLogin = async (req, res) => {
    try {
        const { token } = req.body;
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            return res.status(400).json({ message: 'Invalid Google Token' });
        }
        const { email, name, sub: googleId } = payload;
        // Check domain if required
        if (!email.endsWith('@continental.edu.pe')) {
            return res.status(403).json({ message: 'Acceso restringido a correos institucionales (@continental.edu.pe)' });
        }
        let user = await index_1.prisma.user.findUnique({ where: { email } });
        if (!user) {
            // Auto-register logic
            // Generate a random password since they use Google
            const randomPassword = Math.random().toString(36).slice(-8);
            const hashedPassword = await bcryptjs_1.default.hash(randomPassword, 10);
            user = await index_1.prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    fullName: name || 'Google User',
                    role: 'STUDENT', // Default role
                    // dni: googleId, // Might not want to map googleId to DNI directly, leaving undefined or handling differently if DNI is mandatory
                }
            });
        }
        const jwtToken = jsonwebtoken_1.default.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.cookie('token', jwtToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        res.json({
            message: 'Login successful',
            user: { id: user.id, role: user.role, fullName: user.fullName }
        });
    }
    catch (error) {
        console.error('Google Login Error:', error);
        res.status(500).json({ message: 'Google login failed' });
    }
};
exports.googleLogin = googleLogin;
const register = async (req, res) => {
    try {
        const { email, password, fullName, role, dni } = req.body;
        const existingUser = await index_1.prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        // Enforce institutional email for self-registration
        if (!email.endsWith('@continental.edu.pe')) { // Adjust domain as needed
            return res.status(400).json({ message: 'Debe usar un correo institucional (@continental.edu.pe)' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await index_1.prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                role: 'STUDENT', // Force role to STUDENT
                dni
            }
        });
        res.status(201).json({ message: 'User created successfully', userId: user.id });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`Login attempt for: ${email}`);
        if (!email.endsWith('@continental.edu.pe')) {
            return res.status(403).json({ message: 'Acceso restringido a correos institucionales (@continental.edu.pe)' });
        }
        const user = await index_1.prisma.user.findUnique({ where: { email } });
        if (!user) {
            console.log('User not found');
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            console.log('Password mismatch');
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        console.log('Login successful, generating token');
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        res.json({
            message: 'Login successful',
            user: { id: user.id, role: user.role, fullName: user.fullName }
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during login' });
    }
};
exports.login = login;
const logout = (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};
exports.logout = logout;
const getMe = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user.id;
        const user = await index_1.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                dni: true,
                career: true,
                digitalSignature: true
            }
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getMe = getMe;
