import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const password = await bcrypt.hash('Password123', 10);

  await prisma.user.upsert({
    where: {
      email: 'admin@example.com',
    },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@example.com',
      password,
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: {
      email: 'usuario@example.com',
    },
    update: {},
    create: {
      name: 'Usuario',
      email: 'usuario@example.com',
      password,
      role: 'user',
    },
  });

  console.log('✅ Usuarios de prueba creados.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });