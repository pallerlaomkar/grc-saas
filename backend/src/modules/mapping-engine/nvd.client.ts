import prisma from '../../utils/prisma';
import { env } from '../../config/env';

const NVD_BASE = 'https://services.nvd.nist.gov/rest/json/cves/2.0';

export async function fetchCveData(cveId: string): Promise<{ cvssScore: number | null; isKnownExploited: boolean } | null> {
  const cacheKey = `nvd:${cveId}`;
  const cached = await prisma.mappingCache.findUnique({ where: { cacheKey } });
  if (cached && cached.expiresAt > new Date()) {
    return cached.payload as any;
  }

  try {
    const url = `${NVD_BASE}?cveId=${cveId}`;
    const res = await fetch(url, {
      headers: env.NVD_API_KEY ? { apiKey: env.NVD_API_KEY } : {},
    });
    if (!res.ok) throw new Error(`NVD fetch returned ${res.status}`);

    const data = await res.json() as { vulnerabilities?: { cve: any }[] };
    const vuln = data.vulnerabilities?.[0]?.cve;
    if (!vuln) return null;

    const metrics = vuln.metrics;
    let cvssScore: number | null = null;
    if (metrics?.cvssMetricV31?.length) {
      cvssScore = metrics.cvssMetricV31[0].cvssData.baseScore;
    } else if (metrics?.cvssMetricV30?.length) {
      cvssScore = metrics.cvssMetricV30[0].cvssData.baseScore;
    }

    const result = { cvssScore, isKnownExploited: false };
    await prisma.mappingCache.upsert({
      where: { cacheKey },
      update: { payload: result, fetchedAt: new Date(), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      create: { cacheKey, payload: result, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });

    return result;
  } catch (err) {
    if (cached) return cached.payload as any;
    return null;
  }
}
