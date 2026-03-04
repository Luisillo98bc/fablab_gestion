import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Create Admins
    const admins = [
        { email: 'admin@admin.com', fullName: 'Administrador 1' },
        { email: 'admin@example.com', fullName: 'Administrador 2' }
    ];

    for (const data of admins) {
        await prisma.user.upsert({
            where: { email: data.email },
            update: {},
            create: {
                email: data.email,
                password: hashedPassword,
                fullName: data.fullName,
                role: 'ADMIN',
                dni: '00000000'
            }
        });
    }

    // Create Default Cycle
    const cycle = await prisma.cycle.upsert({
        where: { name: '2026-10' },
        update: {},
        create: {
            name: '2026-10',
            startDate: new Date('2026-01-01'),
            endDate: new Date('2026-06-30'),
            status: 'ACTIVE'
        }
    });

    // Create Sample Lab
    await prisma.lab.upsert({
        where: { code: 'LAB-01' },
        update: {},
        create: {
            name: 'Laboratorio de Innovación 1',
            code: 'LAB-01',
            location: 'Pabellón A - Piso 3',
            capacity: 25,
            description: 'Laboratorio equipado para prácticas de manufactura digital y prototipado.'
        }
    });

    console.log('RECOVERY_SUCCESSFUL');
    console.log('Admin Email: admin@admin.com');
    console.log('Default Cycle: 2026-10');
}

main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
