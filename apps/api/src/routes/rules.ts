import { ruleCreateSchema, ruleUpdateSchema } from '@garden-bot/shared';
import { Router } from 'express';

import { getContext } from '../utils/http';

export const rulesRouter = Router();

rulesRouter.get('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const enabled = req.query.enabled ? req.query.enabled === 'true' : undefined;
    const deviceId = typeof req.query.deviceId === 'string' ? req.query.deviceId : undefined;

    const rules = await context.repository.listRules({
      enabled,
      deviceId,
    });

    res.json({ data: rules });
  } catch (error) {
    next(error);
  }
});

rulesRouter.get('/:id', async (req, res, next) => {
  try {
    const context = getContext(req);
    const rule = await context.repository.getRuleById(req.params.id);

    if (!rule) {
      res.status(404).json({ message: 'Rule not found' });
      return;
    }

    res.json({ data: rule });
  } catch (error) {
    next(error);
  }
});

rulesRouter.post('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const payload = ruleCreateSchema.parse(req.body);

    const rule = await context.repository.createRule(payload);
    await context.repository.createEventLog({
      level: 'info',
      message: `Rule created: ${rule.name}`,
      source: 'api',
      entityType: 'rule',
      entityId: rule.id,
    });

    context.wsHub.broadcast({ type: 'rule:created', data: rule });
    res.status(201).json({ data: rule });
  } catch (error) {
    next(error);
  }
});

rulesRouter.patch('/:id', async (req, res, next) => {
  try {
    const context = getContext(req);
    const payload = ruleUpdateSchema.parse(req.body);

    const rule = await context.repository.updateRule(req.params.id, payload);
    if (!rule) {
      res.status(404).json({ message: 'Rule not found' });
      return;
    }

    await context.repository.createEventLog({
      level: 'info',
      message: `Rule updated: ${rule.name}`,
      source: 'api',
      entityType: 'rule',
      entityId: rule.id,
    });

    context.wsHub.broadcast({ type: 'rule:updated', data: rule });
    res.json({ data: rule });
  } catch (error) {
    next(error);
  }
});

rulesRouter.delete('/:id', async (req, res, next) => {
  try {
    const context = getContext(req);
    const deleted = await context.repository.deleteRule(req.params.id);

    if (!deleted) {
      res.status(404).json({ message: 'Rule not found' });
      return;
    }

    await context.repository.createEventLog({
      level: 'warn',
      message: `Rule deleted: ${req.params.id}`,
      source: 'api',
      entityType: 'rule',
      entityId: req.params.id,
    });

    context.wsHub.broadcast({ type: 'rule:deleted', data: { id: req.params.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
