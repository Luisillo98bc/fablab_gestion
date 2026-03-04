"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const email = 'lbautistac@continental.edu.pe';
    const updatedUser = await prisma.user.update({
        where: { email },
        data: { role: 'ADMIN' },
    });
    console.log(`Updated user ${updatedUser.email} to role: ${updatedUser.role}`);
}
main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
