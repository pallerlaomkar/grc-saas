import { describe, it, expect } from 'vitest';
import { computeLikelihood, computeImpact, computeRiskLevel } from '../src/modules/risk/risk.scoring';

describe('computeLikelihood', () => {
  it('baseline-only returns hint value with breakdown', () => {
    const r = computeLikelihood({ baselineHint: 3, cvssScore: null, isKnownExploited: false, implementedControlCount: 0 });
    expect(r.value).toBe(3);
    expect(r.breakdown).toContain('CVE adjustment (0, no linked CVE)');
  });

  it('adds +1 for CVSS >= 7.0', () => {
    const r = computeLikelihood({ baselineHint: 2, cvssScore: 8.1, isKnownExploited: false, implementedControlCount: 0 });
    expect(r.value).toBe(3);
    expect(r.breakdown.some(b => b.includes('+1'))).toBe(true);
  });

  it('adds +1 for known exploited', () => {
    const r = computeLikelihood({ baselineHint: 2, cvssScore: null, isKnownExploited: true, implementedControlCount: 0 });
    expect(r.value).toBe(3);
  });

  it('subtracts for implemented controls', () => {
    const r = computeLikelihood({ baselineHint: 4, cvssScore: null, isKnownExploited: false, implementedControlCount: 3 });
    expect(r.value).toBe(2);
  });

  it('clamps to floor of 1', () => {
    const r = computeLikelihood({ baselineHint: 1, cvssScore: null, isKnownExploited: false, implementedControlCount: 5 });
    expect(r.value).toBe(1);
  });

  it('clamps to ceiling of 5', () => {
    const r = computeLikelihood({ baselineHint: 5, cvssScore: 9.0, isKnownExploited: true, implementedControlCount: 0 });
    expect(r.value).toBe(5);
  });
});

describe('computeImpact', () => {
  it('returns asset criticality as base', () => {
    const r = computeImpact({ assetCriticality: 3, isRegulated: false, dependencyFanOut: 0 });
    expect(r.value).toBe(3);
  });

  it('floors at 3 for regulated data', () => {
    const r = computeImpact({ assetCriticality: 1, isRegulated: true, dependencyFanOut: 0 });
    expect(r.value).toBe(3);
  });

  it('adds dependency fan-out', () => {
    const r = computeImpact({ assetCriticality: 2, isRegulated: false, dependencyFanOut: 2 });
    expect(r.value).toBe(4);
  });

  it('clamps to 5', () => {
    const r = computeImpact({ assetCriticality: 5, isRegulated: true, dependencyFanOut: 5 });
    expect(r.value).toBe(5);
  });
});

describe('computeRiskLevel', () => {
  it('1-4 is LOW', () => {
    expect(computeRiskLevel(1)).toBe('LOW');
    expect(computeRiskLevel(4)).toBe('LOW');
  });
  it('5-9 is MEDIUM', () => {
    expect(computeRiskLevel(5)).toBe('MEDIUM');
    expect(computeRiskLevel(9)).toBe('MEDIUM');
  });
  it('10-14 is HIGH', () => {
    expect(computeRiskLevel(10)).toBe('HIGH');
    expect(computeRiskLevel(14)).toBe('HIGH');
  });
  it('15-25 is CRITICAL', () => {
    expect(computeRiskLevel(15)).toBe('CRITICAL');
    expect(computeRiskLevel(25)).toBe('CRITICAL');
  });
});
