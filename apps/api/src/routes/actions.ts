import { actionRequestSchema } from '@garden-bot/shared';
import { Router } from 'express';

import { getContext } from '../utils/http';

export const actionsRouter = Router();

actionsRouter.post('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const payload = actionRequestSchema.parse(req.body);

    const device = await context.repository.getDeviceById(payload.deviceId);
    if (!device) {
      res.status(404).json({ message: 'Device not found' });
      return;
    }

    const action = await context.repository.createActionResult(payload);

    await context.repository.createEventLog({
      level: 'info',
      message: `Action requested: ${payload.action}`,
      source: 'action',
      entityType: 'action',
      entityId: action.id,
      metadata: {
        deviceId: payload.deviceId,
      },
    });

    context.wsHub.broadcast({ type: 'action:requested', data: action });
    res.status(202).json({ data: action });
  } catch (error) {
    next(error);
  }
});
