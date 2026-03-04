"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const users = await prisma.user.findMany();
    console.log('USERS_COUNT:', users.length);
    if (users.length > 0) {
        console.log('FIRST_USER_EMAIL:', users[0].email);
    }
}
main().finally(() => prisma.$disconnect());
