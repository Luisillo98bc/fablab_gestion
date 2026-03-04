import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    console.log('Connecting to DB with URL:', process.env.DATABASE_URL);
    try {
        await prisma.$connect();
        console.log('Successfully connected to the database!');

        // Check if tables exist
        // This might fail if push failed, but connection should work.
        const users = await prisma.user.count();
        console.log('User count:', users);
    } catch (err) {
        console.error('Error connecting to DB:', err);
    } finally {
        await prisma.$disconnect();
    }
}

main();
