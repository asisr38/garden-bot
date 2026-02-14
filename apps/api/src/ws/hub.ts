import type { Logger } from 'pino';
import { WebSocketServer, type RawData, type WebSocket } from 'ws';

interface OutboundEvent {
  type: string;
  data: unknown;
}

export class WebSocketHub {
  constructor(
    private readonly wss: WebSocketServer,
    private readonly logger: Logger,
  ) {
    this.wss.on('connection', (socket) => {
      this.logger.info('WebSocket client connected');
      socket.send(JSON.stringify({ type: 'connection:ready', data: { message: 'Connected' } }));

      socket.on('close', () => {
        this.logger.info('WebSocket client disconnected');
      });

      socket.on('message', (message: RawData) => {
        this.handleIncomingMessage(socket, message.toString());
      });
    });
  }

  broadcast(event: OutboundEvent): void {
    const payload = JSON.stringify(event);

    for (const client of this.wss.clients) {
      if (client.readyState === client.OPEN) {
        client.send(payload);
      }
    }
  }

  private handleIncomingMessage(socket: WebSocket, payload: string): void {
    if (payload === 'ping') {
      socket.send(JSON.stringify({ type: 'pong', data: { at: new Date().toISOString() } }));
      return;
    }

    socket.send(JSON.stringify({ type: 'ack', data: { received: true } }));
  }
}
