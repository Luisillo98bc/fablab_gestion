import { z } from 'zod';

export const createUserSchema = z.object({
    body: z.object({
        email: z.string().email('Email inválido'),
        password: z.string().min(6, 'Mínimo 6 caracteres'),
        fullName: z.string().min(2, 'Mínimo 2 caracteres'),
        dni: z.string().optional(),
        role: z.enum(['ADMIN', 'TECHNICIAN', 'STUDENT']).optional(),
        labId: z.number().int().optional(),
        career: z.string().optional()
    })
});

export const updateUserSchema = z.object({
    body: z.object({
        email: z.string().email('Email inválido').optional(),
        fullName: z.string().min(2, 'Mínimo 2 caracteres').optional(),
        role: z.enum(['ADMIN', 'TECHNICIAN', 'STUDENT']).optional(),
        labId: z.number().int().optional(),
        career: z.string().optional()
    })
});
