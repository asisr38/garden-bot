import type { Logger } from 'pino';

import type { Repository } from './repositories/types';
import type { WebSocketHub } from './ws/hub';

export interface AppContext {
  repository: Repository;
  logger: Logger;
  wsHub: WebSocketHub;
}
