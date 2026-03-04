"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function updateUserToAdmin() {
    try {
        // Update the user with email lbautistac@continental.edu.pe to ADMIN
        const user = await prisma.user.update({
            where: {
                email: 'lbautistac@continental.edu.pe'
            },
            data: {
                role: 'ADMIN'
            }
        });
        console.log('✅ Usuario actualizado exitosamente:');
        console.log(`   Email: ${user.email}`);
        console.log(`   Nombre: ${user.fullName}`);
        console.log(`   Rol: ${user.role}`);
    }
    catch (error) {
        console.error('❌ Error al actualizar usuario:', error);
    }
    finally {
        await prisma.$disconnect();
    }
}
updateUserToAdmin();
