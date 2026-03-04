"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Connecting to DB with URL:', process.env.DATABASE_URL);
    try {
        await prisma.$connect();
        console.log('Successfully connected to the database!');
        // Check if tables exist
        // This might fail if push failed, but connection should work.
        const users = await prisma.user.count();
        console.log('User count:', users);
    }
    catch (err) {
        console.error('Error connecting to DB:', err);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
