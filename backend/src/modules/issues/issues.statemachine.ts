export type IssueState = 'NEW' | 'ANALYSE' | 'RESPOND' | 'REVIEW' | 'CLOSED';

const transitions: Record<IssueState, IssueState[]> = {
  NEW: ['ANALYSE'],
  ANALYSE: ['RESPOND'],
  RESPOND: ['REVIEW'],
  REVIEW: ['CLOSED'],
  CLOSED: [],
};

export interface TransitionPayload {
  toState: IssueState;
  rootCause?: string;
  responseDecision?: 'REMEDIATE' | 'ACCEPT';
}

export interface TransitionResult {
  allowed: boolean;
  error?: string;
  requiredFields?: string[];
}

const requiredFields: Record<string, string[]> = {
  'ANALYSE->RESPOND': ['rootCause'],
  'RESPOND->REVIEW': ['responseDecision'],
};

export function canTransition(
  current: IssueState,
  target: IssueState,
  payload: TransitionPayload,
): TransitionResult {
  if (current === target) {
    return { allowed: false, error: `Issue is already in ${current} state` };
  }
  if (!transitions[current].includes(target)) {
    return {
      allowed: false,
      error: `Cannot transition from ${current} to ${target}. Legal transitions: ${transitions[current].join(', ') || 'none (terminal state)'}`,
    };
  }
  const key = `${current}->${target}`;
  const fields = requiredFields[key];
  if (fields) {
    const missing = fields.filter(f => !(payload as any)[f]);
    if (missing.length > 0) {
      return { allowed: false, error: `Missing required fields: ${missing.join(', ')}`, requiredFields: missing };
    }
  }
  return { allowed: true };
}
