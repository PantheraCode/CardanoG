import { PrismaClient } from '@prisma/client';
import { config } from '../config';

// PrismaClient singleton
const prismaClientSingleton = () => {
  return new PrismaClient({
    log: config.isDevelopment ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: config.database.url,
      },
    },
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const prisma = globalThis.prisma ?? prismaClientSingleton();

if (config.isDevelopment) {
  globalThis.prisma = prisma;
}

// Graceful shutdown
export const disconnectPrisma = async () => {
  await prisma.$disconnect();
};
