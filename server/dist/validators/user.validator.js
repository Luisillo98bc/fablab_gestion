"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserSchema = exports.createUserSchema = void 0;
const zod_1 = require("zod");
exports.createUserSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Email inválido'),
        password: zod_1.z.string().min(6, 'Mínimo 6 caracteres'),
        fullName: zod_1.z.string().min(2, 'Mínimo 2 caracteres'),
        dni: zod_1.z.string().optional(),
        role: zod_1.z.enum(['ADMIN', 'TECHNICIAN', 'STUDENT']).optional(),
        labId: zod_1.z.number().int().optional(),
        career: zod_1.z.string().optional()
    })
});
exports.updateUserSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Email inválido').optional(),
        fullName: zod_1.z.string().min(2, 'Mínimo 2 caracteres').optional(),
        role: zod_1.z.enum(['ADMIN', 'TECHNICIAN', 'STUDENT']).optional(),
        labId: zod_1.z.number().int().optional(),
        career: zod_1.z.string().optional()
    })
});
