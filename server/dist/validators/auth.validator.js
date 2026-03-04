"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Debe ser un email válido'),
        password: zod_1.z.string().min(1, 'La contraseña es requerida'),
    })
});
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Debe ser un email válido'),
        password: zod_1.z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
        fullName: zod_1.z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
        dni: zod_1.z.string().optional(),
        career: zod_1.z.string().optional()
    })
});
