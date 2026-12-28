import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tree = {
  Produce: ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Coffee'],
  'Farm Inputs': ['Seeds', 'Fertilizers', 'Animal Feed'],
  Equipment: ['Hand Tools', 'Irrigation', 'Tractors'],
};

function save(name, parentId = null) {
  const slug = name.toLowerCase().replaceAll(' ', '-');
  return prisma.category.upsert({
    where: { slug },
    update: { name, parentId },
    create: { name, slug, parentId },
  });
}

for (const [parent, children] of Object.entries(tree)) {
  const { id } = await save(parent);
  for (const child of children) await save(child, id);
}

await prisma.$disconnect();
