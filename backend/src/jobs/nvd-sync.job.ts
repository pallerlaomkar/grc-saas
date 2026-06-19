import prisma from '../utils/prisma';
import { fetchCveData } from '../modules/mapping-engine/nvd.client';
import { isCveKnownExploited } from '../modules/mapping-engine/cisa-kev.client';

export async function nvdSync() {
  console.log('[NVD Sync] Starting nightly sync...');

  const vulns = await prisma.vulnerability.findMany({
    where: { cveId: { not: null } },
    include: { risks: { include: { assessments: { orderBy: { assessedAt: 'desc' }, take: 1 } } } },
  });

  for (const vuln of vulns) {
    const data = await fetchCveData(vuln.cveId!);
    if (!data) continue;

    const knownExploited = await isCveKnownExploited(vuln.cveId!);

    const oldScore = vuln.cvssScore;
    await prisma.vulnerability.update({
      where: { id: vuln.id },
      data: {
        cvssScore: data.cvssScore,
        cvssSyncedAt: new Date(),
        isKnownExploited: knownExploited,
      },
    });

    if (oldScore !== null && data.cvssScore !== null && Math.abs(data.cvssScore - oldScore) >= 1.0) {
      console.log(`[NVD Sync] CVSS for ${vuln.cveId} changed materially: ${oldScore} → ${data.cvssScore}`);
    }
  }

  console.log(`[NVD Sync] Synced ${vulns.length} vulnerabilities`);
}
