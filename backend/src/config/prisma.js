const { PrismaClient } = require('@prisma/client');

// Prevent multiple instances during hot reload in development
// In production (Railway), always create a fresh instance
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({
    log: ['error', 'warn'],
  });
} else {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({ log: ['error'] });
  }
  prisma = global.__prisma;
}

// Graceful shutdown — important for Railway container restarts
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

module.exports = prisma;
