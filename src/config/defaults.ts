export const OBSERVATION_MATCH_THRESHOLD = 0.85;
export const CLAIM_MATCH_THRESHOLD = 0.9;

export const PROMOTION_THRESHOLDS: Record<string, number> = {
  assertion: 3,
  gotcha: 2,
  drift: 5,
  'recurring-bug': 2,
  constraint: 2,
  invariant: 3,
};

export const FRESHNESS_WINDOWS_DAYS: Record<string, number> = {
  invariant: 365,
  narrative: 180,
  rule: 90,
  drift: 60,
  gotcha: 60,
  constraint: 30,
  'recurring-bug': 30,
};
