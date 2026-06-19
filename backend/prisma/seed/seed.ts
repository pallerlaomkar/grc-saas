import { PrismaClient, ControlTheme, ThreatSource } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import annexAControls from './annexA_controls.json';
import threatCatalog from './threat_catalog.json';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  if ((await prisma.user.count()) > 0) {
    console.log('Admin user already exists, skipping seed.');
    return;
  }

  const framework = await prisma.framework.create({
    data: {
      name: 'ISO/IEC 27001:2022',
      version: '2022',
      description: 'Information security, cybersecurity and privacy protection — Information security management systems requirements',
    },
  });
  console.log(`Created framework: ${framework.name}`);

  for (const c of annexAControls as any[]) {
    await prisma.annexAClause.create({
      data: {
        frameworkId: framework.id,
        clauseRef: c.clauseRef,
        title: c.title,
        objectiveText: c.objectiveText,
        theme: c.theme as ControlTheme,
      },
    });
  }
  console.log(`Seeded ${annexAControls.length} Annex A clauses`);

  for (const t of threatCatalog as any[]) {
    await prisma.threatCatalogEntry.create({
      data: {
        name: t.name,
        description: t.description,
        source: t.source as ThreatSource,
        mitreTechniqueId: t.mitreTechniqueId ?? null,
        defaultLikelihoodHint: t.defaultLikelihoodHint,
        citationNote: t.citationNote ?? null,
      },
    });
  }
  console.log(`Seeded ${threatCatalog.length} threat catalog entries`);

  const adminHash = await bcrypt.hash('admin123', 12);
  await prisma.user.create({
    data: {
      email: 'admin@cytrusst.grc',
      passwordHash: adminHash,
      fullName: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('Created default admin user: admin@cytrusst.grc / admin123');

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
