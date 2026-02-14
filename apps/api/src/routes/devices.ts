import { deviceCreateSchema, deviceUpdateSchema } from '@garden-bot/shared';
import { Router } from 'express';

import { getContext } from '../utils/http';

export const devicesRouter = Router();

devicesRouter.get('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const devices = await context.repository.listDevices();
    res.json({ data: devices });
  } catch (error) {
    next(error);
  }
});

devicesRouter.get('/:id', async (req, res, next) => {
  try {
    const context = getContext(req);
    const device = await context.repository.getDeviceById(req.params.id);

    if (!device) {
      res.status(404).json({ message: 'Device not found' });
      return;
    }

    res.json({ data: device });
  } catch (error) {
    next(error);
  }
});

devicesRouter.post('/', async (req, res, next) => {
  try {
    const context = getContext(req);
    const payload = deviceCreateSchema.parse(req.body);

    const device = await context.repository.createDevice(payload);
    await context.repository.createEventLog({
      level: 'info',
      message: `Device created: ${device.name}`,
      source: 'api',
      entityType: 'device',
      entityId: device.id,
    });

    context.wsHub.broadcast({ type: 'device:created', data: device });
    res.status(201).json({ data: device });
  } catch (error) {
    next(error);
  }
});

devicesRouter.patch('/:id', async (req, res, next) => {
  try {
    const context = getContext(req);
    const payload = deviceUpdateSchema.parse(req.body);

    const device = await context.repository.updateDevice(req.params.id, payload);
    if (!device) {
      res.status(404).json({ message: 'Device not found' });
      return;
    }

    await context.repository.createEventLog({
      level: 'info',
      message: `Device updated: ${device.name}`,
      source: 'api',
      entityType: 'device',
      entityId: device.id,
    });

    context.wsHub.broadcast({ type: 'device:updated', data: device });
    res.json({ data: device });
  } catch (error) {
    next(error);
  }
});

devicesRouter.delete('/:id', async (req, res, next) => {
  try {
    const context = getContext(req);
    const deleted = await context.repository.deleteDevice(req.params.id);

    if (!deleted) {
      res.status(404).json({ message: 'Device not found' });
      return;
    }

    await context.repository.createEventLog({
      level: 'warn',
      message: `Device deleted: ${req.params.id}`,
      source: 'api',
      entityType: 'device',
      entityId: req.params.id,
    });

    context.wsHub.broadcast({ type: 'device:deleted', data: { id: req.params.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
