"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const user = await prisma.user.findUnique({
        where: { email: 'lbautistac@continental.edu.pe' }
    });
    console.log('USER_ROLE:', user?.role);
}
main().finally(() => prisma.$disconnect());
