import prisma from '../../utils/prisma';
import { fetchMitigationsForTechnique } from './mitre.client';
import mitigationToAnnexA from '../../../prisma/seed/mitigation_to_annexA.json';

export interface ControlSuggestion {
  clauseRef: string;
  controlId: string;
  rationale: string;
  source: 'MITRE_MAPPING' | 'KEYWORD_FALLBACK';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  citationTrail: string[];
}

export async function suggestControlsForRisk(
  threatId: string,
  assetId?: string,
): Promise<ControlSuggestion[]> {
  const threat = await prisma.threatCatalogEntry.findUnique({ where: { id: threatId } });
  if (!threat) return [];

  const suggestions: ControlSuggestion[] = [];
  const seen = new Set<string>();

  if (threat.mitreTechniqueId) {
    const mitigations = await fetchMitigationsForTechnique(threat.mitreTechniqueId);

    for (const mitId of mitigations) {
      const mappings = (mitigationToAnnexA as any[]).filter(
        (m: any) => m.mitreMitigationId === mitId,
      );
      for (const m of mappings) {
        for (const clauseRef of m.annexAClauses) {
          if (seen.has(clauseRef)) continue;
          seen.add(clauseRef);

          const clause = await prisma.annexAClause.findFirst({
            where: { clauseRef },
            include: { controls: { where: assetId ? {} : undefined } },
          });

          if (clause) {
            const control = clause.controls[0];
            suggestions.push({
              clauseRef: clause.clauseRef,
              controlId: control?.id ?? clause.id,
              rationale: m.rationale,
              source: 'MITRE_MAPPING',
              confidence: 'HIGH',
              citationTrail: [
                `MITRE ${threat.mitreTechniqueId}`,
                `MITRE ${m.mitreMitigationId} ${m.mitreMitigationName}`,
                `mitigation_to_annexA.json: ${m.mitreMitigationId} → ${clauseRef}`,
              ],
            });
          }
        }
      }

      if (mitigations.length > 0 && suggestions.length === 0) {
        for (const mitId of mitigations) {
          const mappings = (mitigationToAnnexA as any[]).filter(
            (m: any) => m.mitreMitigationId === mitId,
          );
          if (mappings.length === 0) {
            const partialMappings = (mitigationToAnnexA as any[]).filter(
              (m: any) => m.mitreMitigationName.toLowerCase().includes(mitId.toLowerCase()),
            );
            for (const m of partialMappings) {
              for (const clauseRef of m.annexAClauses) {
                if (seen.has(clauseRef)) continue;
                seen.add(clauseRef);
                const clause = await prisma.annexAClause.findFirst({ where: { clauseRef } });
                if (clause) {
                  suggestions.push({
                    clauseRef: clause.clauseRef,
                    controlId: clause.id,
                    rationale: `Partial match: ${m.rationale}`,
                    source: 'MITRE_MAPPING',
                    confidence: 'MEDIUM',
                    citationTrail: [
                      `MITRE ${threat.mitreTechniqueId}`,
                      `MITRE ${mitId} (partial mapping)`,
                    ],
                  });
                }
              }
            }
          }
        }
      }
    }

    if (suggestions.length > 0) return suggestions;
  }

  const keywordSuggestions = await keywordFallbackMatch(threat.name, threat.description);
  for (const ks of keywordSuggestions) {
    if (!seen.has(ks.clauseRef)) {
      seen.add(ks.clauseRef);
      suggestions.push(ks);
    }
  }

  return suggestions;
}

async function keywordFallbackMatch(
  threatName: string,
  threatDescription: string,
): Promise<ControlSuggestion[]> {
  const clauses = await prisma.annexAClause.findMany();
  const keywords = [...threatName.toLowerCase().split(/\s+/), ...threatDescription.toLowerCase().split(/\s+/)].filter(
    w => w.length > 3,
  );

  const results: ControlSuggestion[] = [];

  for (const clause of clauses) {
    const text = `${clause.title} ${clause.objectiveText}`.toLowerCase();
    const matches = keywords.filter(k => text.includes(k));
    if (matches.length > 0) {
      const clauseData = clause;
      const control = await prisma.control.findFirst({ where: { clauseId: clause.id } });
      results.push({
        clauseRef: clauseData.clauseRef,
        controlId: control?.id ?? clause.id,
        rationale: `Keyword match: "${matches.join(', ')}" found in clause "${clauseData.title}"`,
        source: 'KEYWORD_FALLBACK',
        confidence: 'LOW',
        citationTrail: [`keyword_fallback: ${matches.join(', ')}`],
      });
    }
  }

  return results;
}
