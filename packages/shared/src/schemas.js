import { z } from 'zod';
export const isoDatetimeSchema = z.string().datetime({ offset: true });
export const deviceStatusSchema = z.enum(['online', 'offline', 'maintenance']);
export const deviceCreateSchema = z.object({
    name: z.string().min(2).max(100),
    type: z.string().min(2).max(100),
    location: z.string().max(120).optional(),
    status: deviceStatusSchema.default('offline'),
    metadata: z.record(z.string()).optional(),
});
export const deviceUpdateSchema = deviceCreateSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided.',
});
export const ruleOperatorSchema = z.enum(['>', '>=', '<', '<=', '==', '!=']);
export const ruleConditionSchema = z.object({
    metric: z.string().min(1),
    operator: ruleOperatorSchema,
    threshold: z.number(),
});
export const ruleActionSchema = z.object({
    type: z.enum(['notify', 'toggle_device', 'custom']),
    targetDeviceId: z.string().uuid().optional(),
    payload: z.record(z.unknown()).optional(),
});
export const ruleCreateSchema = z.object({
    name: z.string().min(2).max(100),
    description: z.string().max(240).optional(),
    deviceId: z.string().uuid().optional(),
    enabled: z.boolean().default(true),
    condition: ruleConditionSchema,
    action: ruleActionSchema,
});
export const ruleUpdateSchema = ruleCreateSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided.',
});
export const readingCreateSchema = z.object({
    deviceId: z.string().uuid(),
    metric: z.string().min(1).max(100),
    value: z.number(),
    unit: z.string().min(1).max(20),
    timestamp: isoDatetimeSchema.optional(),
});
export const readingQuerySchema = z.object({
    deviceId: z.string().uuid().optional(),
    metric: z.string().optional(),
    from: isoDatetimeSchema.optional(),
    to: isoDatetimeSchema.optional(),
    limit: z.coerce.number().int().positive().max(500).optional(),
});
export const actionRequestSchema = z.object({
    deviceId: z.string().uuid(),
    action: z.enum(['turn_on', 'turn_off', 'restart', 'custom']),
    payload: z.record(z.unknown()).optional(),
    requestedBy: z.string().max(120).optional(),
});
export const logQuerySchema = z.object({
    level: z.enum(['info', 'warn', 'error']).optional(),
    source: z.enum(['api', 'rule_engine', 'device', 'action']).optional(),
    limit: z.coerce.number().int().positive().max(500).optional(),
});
