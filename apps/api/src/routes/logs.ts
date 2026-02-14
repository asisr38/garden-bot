import { logQuerySchema } from '@garden-bot/shared';
import { Router } from 'express';

import { getContext } from '../utils/http';

export const logsRouter = Router();

logsRouter.get('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const query = logQuerySchema.parse(req.query);

    const logs = await context.repository.listEventLogs(query);
    res.json({ data: logs });
  } catch (error) {
    next(error);
  }
});
