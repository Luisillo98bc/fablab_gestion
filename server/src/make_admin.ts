import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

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
