const { PrismaClient } = require('@prisma/client');

// Simple singleton — let the DATABASE_URL env var and schema.prisma
// handle the connection (do NOT override datasources here, as that
// causes a schema-validation error at runtime).
const prismaClientSingleton = () =>
  new PrismaClient({ log: ['error', 'warn'] });

const globalForPrisma = global;
const prisma = globalForPrisma.prisma ?? prismaClientSingleton();
globalForPrisma.prisma = prisma;

module.exports = prisma;
