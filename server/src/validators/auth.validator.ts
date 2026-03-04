import { z } from 'zod';

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Debe ser un email válido'),
        password: z.string().min(1, 'La contraseña es requerida'),
    })
});

export const registerSchema = z.object({
    body: z.object({
        email: z.string().email('Debe ser un email válido'),
        password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
        fullName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
        dni: z.string().optional(),
        career: z.string().optional()
    })
});
