const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createAdmin() {
    try {
        const hash = await bcrypt.hash('admin123', 10);
        const user = await prisma.user.upsert({
            where: { email: 'admin@fablab.test' },
            update: { password: hash },
            create: {
                email: 'admin@fablab.test',
                password: hash,
                fullName: 'Test Admin',
                dni: '00000000',
                career: 'Administración',
                role: 'ADMIN',
            },
        });
        console.log('Created/Updated admin user:', user.email);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createAdmin();
