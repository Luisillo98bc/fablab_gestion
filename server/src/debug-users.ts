import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    const users = await prisma.user.findMany();
    console.log('--- Users in DB ---');
    if (users.length === 0) {
        console.log('No users found!');
    } else {
        users.forEach(u => {
            console.log(`ID: ${u.id}, Email: ${u.email}, Role: ${u.role}, DNI: ${u.dni}`);
        });
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
