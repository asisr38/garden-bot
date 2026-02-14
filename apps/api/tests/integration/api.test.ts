import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { WebSocketServer } from 'ws';

import { createApp } from '../../src/app';
import { logger } from '../../src/logger';
import { InMemoryRepository } from '../../src/repositories/in-memory-repository';
import { WebSocketHub } from '../../src/ws/hub';

describe('api integration', () => {
  const createTestApp = () => {
    const wss = new WebSocketServer({ noServer: true });
    const wsHub = new WebSocketHub(wss, logger);
    const repository = new InMemoryRepository();
    const app = createApp({ repository, logger, wsHub });
    return { app };
  };

  it('creates device, ingests reading, and lists data', async () => {
    const { app } = createTestApp();

    const deviceResponse = await request(app).post('/api/devices').send({
      name: 'Test Device',
      type: 'temperature_sensor',
      status: 'online',
    });

    expect(deviceResponse.status).toBe(201);
    const deviceId = deviceResponse.body.data.id as string;

    const readingResponse = await request(app).post('/api/readings').send({
      deviceId,
      metric: 'temperature',
      value: 29.5,
      unit: 'C',
    });

    expect(readingResponse.status).toBe(201);

    const listReadings = await request(app).get('/api/readings').query({ deviceId });
    expect(listReadings.status).toBe(200);
    expect(listReadings.body.data).toHaveLength(1);

    const rulesResponse = await request(app).post('/api/rules').send({
      name: 'Notify high temp',
      enabled: true,
      condition: {
        metric: 'temperature',
        operator: '>',
        threshold: 28,
      },
      action: {
        type: 'notify',
      },
    });

    expect(rulesResponse.status).toBe(201);

    const actionResponse = await request(app).post('/api/actions').send({
      deviceId,
      action: 'turn_on',
      requestedBy: 'integration-test',
    });

    expect(actionResponse.status).toBe(202);

    const logsResponse = await request(app).get('/api/logs').query({ limit: 10 });
    expect(logsResponse.status).toBe(200);
    expect(logsResponse.body.data.length).toBeGreaterThan(0);
  });

  it('returns validation errors for malformed reading payload', async () => {
    const { app } = createTestApp();

    const response = await request(app).post('/api/readings').send({
      metric: 'temperature',
      value: 'hot',
    });

    expect(response.status).toBe(400);
  });
});
