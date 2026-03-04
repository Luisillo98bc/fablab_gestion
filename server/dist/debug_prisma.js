"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    try {
        console.log('Connecting to database...');
        const labs = await prisma.lab.findMany({
            include: { _count: { select: { reservations: true } } }
        });
        console.log('Labs fetched successfully:', labs);
    }
    catch (e) {
        console.error('Error fetching labs:', e);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
