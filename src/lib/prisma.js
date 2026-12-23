require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

// Reuse one client across hot reloads and warm serverless calls
const globalForPrisma = globalThis;

function createPrismaClient() {
  const postgresAdapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter: postgresAdapter });
}

const prisma = globalForPrisma.prismaClient ?? createPrismaClient();
globalForPrisma.prismaClient = prisma;

module.exports = prisma;
