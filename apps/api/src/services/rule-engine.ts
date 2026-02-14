import type { Reading, Rule } from '@garden-bot/shared';

const operators: Record<string, (left: number, right: number) => boolean> = {
  '>': (left, right) => left > right,
  '>=': (left, right) => left >= right,
  '<': (left, right) => left < right,
  '<=': (left, right) => left <= right,
  '==': (left, right) => left === right,
  '!=': (left, right) => left !== right,
};

export const evaluateRule = (rule: Rule, reading: Reading): boolean => {
  if (!rule.enabled) {
    return false;
  }

  if (rule.deviceId && rule.deviceId !== reading.deviceId) {
    return false;
  }

  if (rule.condition.metric !== reading.metric) {
    return false;
  }

  const compare = operators[rule.condition.operator];
  return compare(reading.value, rule.condition.threshold);
};

export const findTriggeredRules = (rules: Rule[], reading: Reading): Rule[] => {
  return rules.filter((rule) => evaluateRule(rule, reading));
};
