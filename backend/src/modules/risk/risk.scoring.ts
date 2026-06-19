export interface LikelihoodInputs {
  baselineHint: number;
  cvssScore: number | null;
  isKnownExploited: boolean;
  implementedControlCount: number;
}

export interface ImpactInputs {
  assetCriticality: number;
  isRegulated: boolean;
  dependencyFanOut: number;
}

export interface ScoringResult {
  value: number;
  breakdown: string[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function computeLikelihood(inputs: LikelihoodInputs): ScoringResult {
  const breakdown: string[] = [];
  let value = inputs.baselineHint;

  breakdown.push(`Baseline (${value}, threat frequency hint)`);

  if (inputs.cvssScore !== null) {
    if (inputs.cvssScore >= 7.0) {
      value += 1;
      breakdown.push(`CVE adjustment (+1, CVSS ${inputs.cvssScore} is High/Critical)`);
    } else {
      breakdown.push(`CVE adjustment (0, CVSS ${inputs.cvssScore} < 7.0)`);
    }
  } else {
    breakdown.push('CVE adjustment (0, no linked CVE)');
  }

  if (inputs.isKnownExploited) {
    value += 1;
    breakdown.push('CISA KEV adjustment (+1, known exploited vulnerability)');
  }

  if (inputs.implementedControlCount > 0) {
    const reduction = Math.min(inputs.implementedControlCount, 2);
    value -= reduction;
    breakdown.push(`Control adjustment (-${reduction}, ${inputs.implementedControlCount} implemented controls mapped)`);
  } else {
    breakdown.push('Control adjustment (0, no implemented controls yet)');
  }

  value = clamp(value, 1, 5);
  breakdown.push(`= Likelihood ${value}`);
  return { value, breakdown };
}

export function computeImpact(inputs: ImpactInputs): ScoringResult {
  const breakdown: string[] = [];
  let value = inputs.assetCriticality;

  breakdown.push(`Asset criticality base (${value})`);

  if (inputs.isRegulated) {
    value = Math.max(value, 3);
    breakdown.push('Data classification floor: regulated/personal data sets minimum impact to 3');
  }

  if (inputs.dependencyFanOut > 0) {
    const add = Math.min(inputs.dependencyFanOut, 5 - value);
    value += add;
    breakdown.push(`Dependency fan-out (+${add}, ${inputs.dependencyFanOut} dependent assets)`);
  }

  value = clamp(value, 1, 5);
  breakdown.push(`= Impact ${value}`);
  return { value, breakdown };
}

export function computeRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  if (score <= 4) return 'LOW';
  if (score <= 9) return 'MEDIUM';
  if (score <= 14) return 'HIGH';
  return 'CRITICAL';
}

export function criticalityToNumber(c: string): number {
  const map: Record<string, number> = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
  return map[c] ?? 2;
}
