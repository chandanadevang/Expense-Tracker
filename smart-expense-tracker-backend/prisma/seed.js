const { PrismaClient } = require('@prisma/client');
const { DEFAULT_CATEGORIES } = require('../src/constants/categories');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: {
        name: cat.name,
        userId: null
      }
    });

    if (!existing) {
      await prisma.category.create({
        data: {
          name: cat.name,
          type: cat.type,
          icon: cat.icon,
          color: cat.color,
          keywords: cat.keywords,
          isDefault: true,
          userId: null
        }
      });
      console.log(`Created default category: ${cat.name}`);
    } else {
      await prisma.category.update({
        where: { id: existing.id },
        data: {
          type: cat.type,
          icon: cat.icon,
          color: cat.color,
          keywords: cat.keywords,
          isDefault: true
        }
      });
      console.log(`Updated default category: ${cat.name}`);
    }
  }

  console.log('✅ Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
