import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.findUnique({
        where: { email: 'lbautistac@continental.edu.pe' }
    });
    console.log('USER_ROLE:', user?.role);
}

main().finally(() => prisma.$disconnect());
