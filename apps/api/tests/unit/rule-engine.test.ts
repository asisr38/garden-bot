import type { Reading, Rule } from '@garden-bot/shared';
import { describe, expect, it } from 'vitest';

import { evaluateRule, findTriggeredRules } from '../../src/services/rule-engine';

const baseRule: Rule = {
  id: 'rule-1',
  name: 'High temp',
  enabled: true,
  condition: {
    metric: 'temperature',
    operator: '>',
    threshold: 30,
  },
  action: {
    type: 'notify',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const reading: Reading = {
  id: 'reading-1',
  deviceId: 'device-1',
  metric: 'temperature',
  value: 34,
  unit: 'C',
  timestamp: new Date().toISOString(),
};

describe('rule engine', () => {
  it('evaluates threshold comparisons correctly', () => {
    expect(evaluateRule(baseRule, reading)).toBe(true);
    expect(evaluateRule({ ...baseRule, condition: { ...baseRule.condition, operator: '<' } }, reading)).toBe(false);
  });

  it('returns only matching rules', () => {
    const rules: Rule[] = [
      baseRule,
      {
        ...baseRule,
        id: 'rule-2',
        enabled: false,
      },
      {
        ...baseRule,
        id: 'rule-3',
        condition: {
          metric: 'humidity',
          operator: '>',
          threshold: 70,
        },
      },
    ];

    const matches = findTriggeredRules(rules, reading);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.id).toBe('rule-1');
  });
});
