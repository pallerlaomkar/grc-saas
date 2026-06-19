import prisma from '../../utils/prisma';

const KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

export async function fetchKnownExploitedList(): Promise<string[]> {
  const cacheKey = 'cisa:kev';
  const cached = await prisma.mappingCache.findUnique({ where: { cacheKey } });
  if (cached && cached.expiresAt > new Date()) {
    return (cached.payload as any).cveIds ?? [];
  }

  try {
    const res = await fetch(KEV_URL);
    if (!res.ok) throw new Error(`CISA KEV fetch returned ${res.status}`);
    const data = await res.json() as { vulnerabilities?: { cveID: string }[] };
    const cveIds: string[] = (data.vulnerabilities ?? []).map((v) => v.cveID);

    await prisma.mappingCache.upsert({
      where: { cacheKey },
      update: { payload: { cveIds }, fetchedAt: new Date(), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
      create: { cacheKey, payload: { cveIds }, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    });

    return cveIds;
  } catch (err) {
    if (cached) return (cached.payload as any).cveIds ?? [];
    return [];
  }
}

export async function isCveKnownExploited(cveId: string): Promise<boolean> {
  const list = await fetchKnownExploitedList();
  return list.includes(cveId);
}
