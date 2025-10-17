import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function count() {
  const total = await prisma.permission.count();
  console.log('\n📊 Total Permissions in Database:', total, '\n');
  await prisma.$disconnect();
}

count();
