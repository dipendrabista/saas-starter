import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const plans = [
  {
    name: 'FREE',
    description: 'Perfect for getting started',
    price: 0,
    currency: 'USD',
    interval: 'month',
    features: JSON.stringify([
      'Up to 5 projects',
      'Basic support',
      '1GB storage',
      'Standard templates',
    ]),
    maxUsers: 1,
    maxStorage: 1,
    isActive: true,
    isPopular: false,
    sortOrder: 1,
  },
  {
    name: 'PRO',
    description: 'For growing businesses',
    price: 29,
    currency: 'USD',
    interval: 'month',
    features: JSON.stringify([
      'Unlimited projects',
      'Priority support',
      '50GB storage',
      'Premium templates',
      'Advanced analytics',
      'Team collaboration (up to 5 users)',
    ]),
    maxUsers: 5,
    maxStorage: 50,
    isActive: true,
    isPopular: true,
    sortOrder: 2,
  },
  {
    name: 'ENTERPRISE',
    description: 'For large organizations',
    price: 99,
    currency: 'USD',
    interval: 'month',
    features: JSON.stringify([
      'Everything in Pro',
      'Unlimited storage',
      'Custom integrations',
      'Dedicated support',
      'Advanced security',
      'Custom branding',
      'Unlimited users',
    ]),
    maxUsers: null, // unlimited
    maxStorage: null, // unlimited
    isActive: true,
    isPopular: false,
    sortOrder: 3,
  },
];

async function seedPlans() {
  console.log('🌱 Seeding plans...');

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { name: plan.name },
      update: plan,
      create: plan,
    });
    console.log(`✅ Plan ${plan.name} seeded`);
  }

  console.log('🎉 Plans seeded successfully!');
}

async function main() {
  try {
    await seedPlans();
  } catch (error) {
    console.error('❌ Error seeding plans:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
