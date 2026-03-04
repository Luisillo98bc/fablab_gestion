"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.catchAsync = exports.errorHandler = void 0;
const AppError_1 = require("../utils/AppError");
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const errorHandler = (err, req, res, next) => {
    let error = err;
    // Default status in case it's not set
    let statusCode = 500;
    if (error instanceof AppError_1.AppError) {
        statusCode = error.statusCode;
    }
    if (error instanceof zod_1.ZodError) {
        statusCode = 400;
        const zodErrors = error.errors;
        const message = zodErrors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
        error = new AppError_1.AppError(`Validation Error: ${message}`, 400);
    }
    if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            statusCode = 409;
            error = new AppError_1.AppError('Conflict: Recurso duplicado, ya existe un registro con este dato único.', 409);
        }
        else if (error.code === 'P2025') {
            statusCode = 404;
            error = new AppError_1.AppError('Recurso no encontrado.', 404);
        }
    }
    // Handle JSON parsing errors etc
    if (error instanceof SyntaxError && 'body' in error) {
        statusCode = 400;
        error = new AppError_1.AppError('Bad Request: Invalid JSON payload', 400);
    }
    // Log the raw error for debugging (in production, use proper logger)
    console.error('ERROR 💥', err.message);
    // Don't leak error details to the client in production if it's not operational
    const responsePayload = {
        status: 'error',
        message: error instanceof AppError_1.AppError ? error.message : (process.env.NODE_ENV === 'production' ? 'Algo salió mal en el servidor' : error.message)
    };
    res.status(statusCode).json(responsePayload);
};
exports.errorHandler = errorHandler;
// Helper function to wrap async route handlers
const catchAsync = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.catchAsync = catchAsync;
