import { Router } from 'express';

import { getContext } from '../utils/http';

export const overviewRouter = Router();

overviewRouter.get('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const snapshot = await context.repository.getDashboardSnapshot();
    res.json({ data: snapshot });
  } catch (error) {
    next(error);
  }
});
