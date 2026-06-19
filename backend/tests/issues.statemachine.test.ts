import { describe, it, expect } from 'vitest';
import { canTransition } from '../src/modules/issues/issues.statemachine';

describe('Issue State Machine', () => {
  it('allows NEW → ANALYSE', () => {
    const r = canTransition('NEW', 'ANALYSE', { toState: 'ANALYSE' });
    expect(r.allowed).toBe(true);
  });

  it('rejects NEW → RESPOND (skip)', () => {
    const r = canTransition('NEW', 'RESPOND', { toState: 'RESPOND' });
    expect(r.allowed).toBe(false);
  });

  it('requires rootCause for ANALYSE → RESPOND', () => {
    const r = canTransition('ANALYSE', 'RESPOND', { toState: 'RESPOND' });
    expect(r.allowed).toBe(false);
    expect(r.requiredFields).toContain('rootCause');
  });

  it('allows ANALYSE → RESPOND with rootCause', () => {
    const r = canTransition('ANALYSE', 'RESPOND', { toState: 'RESPOND', rootCause: 'Missing MFA' });
    expect(r.allowed).toBe(true);
  });

  it('requires responseDecision for RESPOND → REVIEW', () => {
    const r = canTransition('RESPOND', 'REVIEW', { toState: 'REVIEW' });
    expect(r.allowed).toBe(false);
    expect(r.requiredFields).toContain('responseDecision');
  });

  it('allows RESPOND → REVIEW with decision', () => {
    const r = canTransition('RESPOND', 'REVIEW', { toState: 'REVIEW', responseDecision: 'REMEDIATE' });
    expect(r.allowed).toBe(true);
  });

  it('allows REVIEW → CLOSED', () => {
    const r = canTransition('REVIEW', 'CLOSED', { toState: 'CLOSED' });
    expect(r.allowed).toBe(true);
  });

  it('rejects CLOSED → anything', () => {
    const r = canTransition('CLOSED', 'NEW', { toState: 'NEW' });
    expect(r.allowed).toBe(false);
  });

  it('rejects same-state transitions', () => {
    const r = canTransition('NEW', 'NEW', { toState: 'NEW' });
    expect(r.allowed).toBe(false);
  });
});
