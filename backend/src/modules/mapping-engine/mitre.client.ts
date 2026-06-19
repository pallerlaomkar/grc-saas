import prisma from '../../utils/prisma';

const STIX_BASE = 'https://raw.githubusercontent.com/mitre/cti/master';

export async function fetchMitigationsForTechnique(techniqueId: string): Promise<string[]> {
  const cacheKey = `mitre:${techniqueId}`;
  const cached = await prisma.mappingCache.findUnique({ where: { cacheKey } });
  if (cached && cached.expiresAt > new Date()) {
    return (cached.payload as any).mitigations ?? [];
  }

  try {
    const url = `${STIX_BASE}/enterprise-attack/enterprise-attack.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`MITRE fetch returned ${res.status}`);
    const bundle = await res.json() as { objects: any[] };

    const technique = bundle.objects.find(
      (o: any) => o.type === 'attack-pattern' && o.external_references?.some((r: any) => r.external_id === techniqueId),
    );

    const mitigations: string[] = [];
    if (technique) {
      const techniqueIdStix = technique.id;
      bundle.objects.forEach((o: any) => {
        if (o.type === 'course-of-action' && o.created_by_ref) {
          const rel = bundle.objects.find(
            (r: any) =>
              r.type === 'relationship' &&
              r.relationship_type === 'mitigates' &&
              r.source_ref === techniqueIdStix &&
              r.target_ref === o.id,
          );
          if (rel) {
            const extRef = o.external_references?.find((r: any) => r.source_name === 'mitre-attack');
            if (extRef) mitigations.push(extRef.external_id);
          }
        }
      });
    }

    await prisma.mappingCache.upsert({
      where: { cacheKey },
      update: { payload: { mitigations }, fetchedAt: new Date(), expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
      create: { cacheKey, payload: { mitigations }, expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
    });

    return mitigations;
  } catch (err) {
    if (cached) return (cached.payload as any).mitigations ?? [];
    return [];
  }
}
