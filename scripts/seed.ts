import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo users
  const demoUsers = [
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: await hash('password123', 12),
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: await hash('password123', 12),
    },
    {
      name: 'Mike Johnson',
      email: 'mike@example.com',
      password: await hash('password123', 12),
    },
  ];

  for (const userData of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    });
    console.log(`✅ Created user: ${user.name} (${user.email})`);

    // Create subscription for each user
    await prisma.subscription.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        plan: 'PRO',
        status: 'ACTIVE',
      },
    });
    console.log(`✅ Created subscription for: ${user.name}`);
  }

  console.log('🎉 Database seed completed successfully!');
  console.log('\n📝 Demo accounts created:');
  console.log('Email: john@example.com | Password: password123');
  console.log('Email: jane@example.com | Password: password123');
  console.log('Email: mike@example.com | Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
