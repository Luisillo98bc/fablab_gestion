import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    let error = err;

    // Default status in case it's not set
    let statusCode = 500;

    if (error instanceof AppError) {
        statusCode = error.statusCode;
    }

    if (error instanceof ZodError) {
        statusCode = 400;
        const zodErrors = (error as any).errors;
        const message = zodErrors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
        error = new AppError(`Validation Error: ${message}`, 400);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            statusCode = 409;
            error = new AppError('Conflict: Recurso duplicado, ya existe un registro con este dato único.', 409);
        } else if (error.code === 'P2025') {
            statusCode = 404;
            error = new AppError('Recurso no encontrado.', 404);
        }
    }

    // Handle JSON parsing errors etc
    if (error instanceof SyntaxError && 'body' in error) {
        statusCode = 400;
        error = new AppError('Bad Request: Invalid JSON payload', 400);
    }

    // Log the raw error for debugging (in production, use proper logger)
    console.error('ERROR 💥', err.message);

    // Don't leak error details to the client in production if it's not operational
    const responsePayload = {
        status: 'error',
        message: error instanceof AppError ? error.message : (process.env.NODE_ENV === 'production' ? 'Algo salió mal en el servidor' : error.message)
    };

    res.status(statusCode).json(responsePayload);
};

// Helper function to wrap async route handlers
export const catchAsync = (fn: Function) => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
