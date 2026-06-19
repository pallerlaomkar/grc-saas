import prisma from '../../utils/prisma';
import { computeLikelihood, computeImpact, computeRiskLevel, criticalityToNumber } from './risk.scoring';
import { z } from 'zod';

export const createRiskSchema = z.object({
  title: z.string().min(1),
  assetId: z.string().uuid(),
  threatId: z.string().uuid(),
  vulnerabilityId: z.string().uuid().optional(),
  riskOwnerId: z.string().optional(),
  treatmentOption: z.enum(['MODIFY', 'ACCEPT', 'AVOID', 'TRANSFER']).optional(),
  nextReviewDate: z.string().datetime().optional(),
});

export async function createRisk(data: z.infer<typeof createRiskSchema>, userId: string) {
  const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
  if (!asset) throw Object.assign(new Error('Asset not found'), { status: 404 });

  const threat = await prisma.threatCatalogEntry.findUnique({ where: { id: data.threatId } });
  if (!threat) throw Object.assign(new Error('Threat not found'), { status: 404 });

  let vulnerability = null;
  if (data.vulnerabilityId) {
    vulnerability = await prisma.vulnerability.findUnique({ where: { id: data.vulnerabilityId } });
  }

  const controlLinks = data.assetId
    ? await prisma.riskControlLink.findMany({
        where: { risk: { assetId: data.assetId } },
        include: { control: true },
      })
    : [];
  const implementedControlCount = controlLinks.filter(cl => cl.control.implementationStatus === 'IMPLEMENTED').length;

  const likelihoodResult = computeLikelihood({
    baselineHint: threat.defaultLikelihoodHint ?? 2,
    cvssScore: vulnerability?.cvssScore ?? null,
    isKnownExploited: vulnerability?.isKnownExploited ?? false,
    implementedControlCount,
  });

  const impactResult = computeImpact({
    assetCriticality: criticalityToNumber(asset.criticality),
    isRegulated: ['CUSTOMER_PERSONAL_DATA', 'REGULATED'].includes(asset.dataClassification),
    dependencyFanOut: 0,
  });

  const inherentScore = likelihoodResult.value * impactResult.value;
  const inherentLevel = computeRiskLevel(inherentScore);
  const scoringRationale = `Likelihood: ${likelihoodResult.breakdown.join('; ')} | Impact: ${impactResult.breakdown.join('; ')}`;

  const count = await prisma.risk.count();
  const riskCode = `RK-${String(count + 1).padStart(3, '0')}`;

  const risk = await prisma.risk.create({
    data: {
      riskCode,
      title: data.title,
      assetId: data.assetId,
      threatId: data.threatId,
      vulnerabilityId: data.vulnerabilityId ?? null,
      likelihood: likelihoodResult.value,
      impact: impactResult.value,
      inherentScore,
      inherentLevel,
      scoringRationale,
      treatmentOption: data.treatmentOption ?? null,
      riskOwnerId: data.riskOwnerId ?? userId,
      status: 'OPEN',
      dateIdentified: new Date(),
      nextReviewDate: data.nextReviewDate ? new Date(data.nextReviewDate) : null,
    },
  });

  await prisma.riskAssessment.create({
    data: {
      riskId: risk.id,
      likelihood: likelihoodResult.value,
      impact: impactResult.value,
      score: inherentScore,
      scoringRationale,
      assessedById: userId,
    },
  });

  return risk;
}

export async function reassessRisk(riskId: string, userId: string) {
  const risk = await prisma.risk.findUnique({
    where: { id: riskId },
    include: { asset: true, threat: true, vulnerability: true, controlLinks: { include: { control: true } } },
  });
  if (!risk) throw Object.assign(new Error('Risk not found'), { status: 404 });

  const implementedControlCount = risk.controlLinks.filter(cl => cl.control.implementationStatus === 'IMPLEMENTED').length;

  const likelihoodResult = computeLikelihood({
    baselineHint: risk.threat.defaultLikelihoodHint ?? 2,
    cvssScore: risk.vulnerability?.cvssScore ?? null,
    isKnownExploited: risk.vulnerability?.isKnownExploited ?? false,
    implementedControlCount,
  });

  const impactResult = computeImpact({
    assetCriticality: criticalityToNumber(risk.asset.criticality),
    isRegulated: ['CUSTOMER_PERSONAL_DATA', 'REGULATED'].includes(risk.asset.dataClassification),
    dependencyFanOut: 0,
  });

  const inherentScore = likelihoodResult.value * impactResult.value;
  const inherentLevel = computeRiskLevel(inherentScore);
  const scoringRationale = `Likelihood: ${likelihoodResult.breakdown.join('; ')} | Impact: ${impactResult.breakdown.join('; ')}`;

  await prisma.risk.update({
    where: { id: riskId },
    data: {
      likelihood: likelihoodResult.value,
      impact: impactResult.value,
      inherentScore,
      inherentLevel,
      scoringRationale,
    },
  });

  await prisma.riskAssessment.create({
    data: {
      riskId,
      likelihood: likelihoodResult.value,
      impact: impactResult.value,
      score: inherentScore,
      scoringRationale,
      assessedById: userId,
    },
  });

  return { likelihood: likelihoodResult, impact: impactResult, inherentScore, inherentLevel };
}
