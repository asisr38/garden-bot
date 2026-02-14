import type { Request } from 'express';

import type { AppContext } from '../types';

export const getContext = (req: Request): AppContext => req.app.locals.context as AppContext;
