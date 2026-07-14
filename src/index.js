// src/index.js - Punto de entrada: arranca el servidor y verifica la BD
import app from './app.js';
import prisma from './config/prisma.js';

const PORT = process.env.PORT || 3000;

async function main() {
  // Verificar la conexión a la base de datos antes de aceptar tráfico
  try {
    await prisma.$connect();
    console.log('✅ Conexión a la base de datos establecida');
  } catch (err) {
    console.error('❌ No se pudo conectar a la base de datos:', err);
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });

  // Apagado limpio: cerrar el servidor y desconectar Prisma
  const shutdown = (signal) => {
    console.log(`\n${signal} recibido, cerrando...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main();
