import { readingCreateSchema, readingQuerySchema } from '@garden-bot/shared';
import { Router } from 'express';

import { ingestReading } from '../services/reading-service';
import { getContext } from '../utils/http';

export const readingsRouter = Router();

readingsRouter.post('/', async (req, res, next) => {
  try {
    const payload = readingCreateSchema.parse(req.body);
    const context = getContext(req);

    const result = await ingestReading(context, payload);
    res.status(201).json({ data: result.reading, triggeredRules: result.triggeredRules });
  } catch (error) {
    next(error);
  }
});

readingsRouter.get('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const query = readingQuerySchema.parse(req.query);
    const readings = await context.repository.listReadings(query);

    res.json({ data: readings });
  } catch (error) {
    next(error);
  }
});
