import { setInterval } from 'node:timers';

const API_BASE_URL = process.env.API_BASE_URL ?? 'http://localhost:4000';
const DEVICE_ID = process.env.DEVICE_ID ?? '11111111-1111-4111-8111-111111111111';
const METRIC = process.env.METRIC ?? 'temperature';
const UNIT = process.env.UNIT ?? 'C';
const INTERVAL_MS = Number(process.env.INTERVAL_MS ?? 5000);

const randomValue = (): number => Number((25 + Math.random() * 12).toFixed(2));

const sendReading = async (): Promise<void> => {
  const payload = {
    deviceId: DEVICE_ID,
    metric: METRIC,
    value: randomValue(),
    unit: UNIT,
  };

  const response = await fetch(`${API_BASE_URL}/api/readings`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error(`Failed to ingest reading (${response.status}): ${text}`);
    return;
  }

  const body = await response.json();
  console.log('Reading sent:', body.data);
};

console.log(`Starting mock ingestion to ${API_BASE_URL} every ${INTERVAL_MS}ms`);
void sendReading();
setInterval(() => {
  void sendReading();
}, INTERVAL_MS);
