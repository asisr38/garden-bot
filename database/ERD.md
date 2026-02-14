# IoT Dashboard Data Model

## Entities

- `devices`
  - `id` (PK, UUID)
  - `name`, `type`, `location`, `status`, `metadata`
  - `createdAt`, `updatedAt`

- `readings`
  - `id` (PK, UUID)
  - `deviceId` (FK -> `devices.id`)
  - `metric`, `value`, `unit`, `timestamp`
  - Indexed by `timestamp` and (`deviceId`, `timestamp`)

- `rules`
  - `id` (PK, UUID)
  - `deviceId` (nullable FK -> `devices.id`)
  - `enabled`
  - `condition` (JSONB)
  - `action` (JSONB)
  - `createdAt`, `updatedAt`

- `event_logs`
  - `id` (PK, UUID)
  - `level`, `message`, `source`
  - `entityType`, `entityId`, `metadata`, `timestamp`

- `action_requests`
  - `id` (PK, UUID)
  - `status`, `requestedAt`, `request` (JSONB)

## Relationships

- One `device` has many `readings`.
- One `device` may have many `rules`.
- `event_logs` can reference entities via (`entityType`, `entityId`) for flexible audit trails.
