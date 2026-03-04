"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const prisma = new client_1.PrismaClient();
async function main() {
    const email = 'admin@example.com';
    const password = 'adminpassword';
    const hashedPassword = await bcryptjs_1.default.hash(password, 10);
    try {
        const upsertUser = await prisma.user.upsert({
            where: { email },
            update: {},
            create: {
                email,
                password: hashedPassword,
                fullName: 'Administrator',
                role: 'ADMIN',
                dni: '00000000'
            },
        });
        console.log(`Admin user ensured: ${upsertUser.email} / ${password}`);
    }
    catch (e) {
        console.error(e);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
