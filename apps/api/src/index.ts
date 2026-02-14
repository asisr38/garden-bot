import { createServer } from 'node:http';

import { WebSocketServer } from 'ws';

import { createApp } from './app';
import { env } from './config/env';
import { logger } from './logger';
import { createRepository } from './repositories/factory';
import { WebSocketHub } from './ws/hub';

const repository = createRepository();

const wss = new WebSocketServer({ noServer: true });
const wsHub = new WebSocketHub(wss, logger);

const app = createApp({
  repository,
  logger,
  wsHub,
});

const server = createServer(app);

server.on('upgrade', (req, socket, head) => {
  if (!req.url?.startsWith('/ws')) {
    socket.destroy();
    return;
  }

  wss.handleUpgrade(req, socket, head, (client) => {
    wss.emit('connection', client, req);
  });
});

server.listen(env.PORT, () => {
  logger.info(
    {
      port: env.PORT,
      repositoryProvider: env.REPOSITORY_PROVIDER,
    },
    'API server started',
  );
});
