import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import app from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  });
});

test('sensor API supports CRUD, validation, filters, and statistics', async () => {
  const headers = { 'content-type': 'application/json' };
  const sensorData = {
    name: '  Сенсор Парк  ',
    district: '  Галицький  ',
    noiseLevel: 54,
    status: 'active'
  };
  const request = (path, options) => fetch(`${baseUrl}${path}`, options);

  let response = await request('/');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: 'Acoustic Watch API is running'
  });

  response = await request('/api/sensors');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, 5);

  response = await request(
    '/api/sensors?status=active&district=%D0%93%D0%B0%D0%BB%D0%B8%D1%86%D1%8C%D0%BA%D0%B8%D0%B9'
  );
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).map(({ id }) => id), [1]);

  response = await request('/api/sensors?status=unknown');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);

  response = await request('/api/sensors/stats');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    total: 5,
    active: 4,
    inactive: 1,
    averageNoiseLevel: 66.4
  });

  response = await request('/api/sensors/abc');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Invalid sensor ID' });

  response = await request('/api/sensors/999');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Sensor not found' });

  response = await request('/api/sensors', {
    method: 'POST',
    headers,
    body: JSON.stringify(sensorData)
  });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), {
    id: 6,
    name: 'Сенсор Парк',
    district: 'Галицький',
    noiseLevel: 54,
    status: 'active'
  });

  response = await request('/api/sensors', {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...sensorData, noiseLevel: '70' })
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Invalid sensor data' });

  response = await request('/api/sensors', {
    method: 'POST',
    headers,
    body: '{invalid json'
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Invalid JSON' });

  response = await request('/api/sensors/6', {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      id: 999,
      name: 'Сенсор Парк Оновлений',
      district: 'Личаківський',
      noiseLevel: 63,
      status: 'inactive'
    })
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    id: 6,
    name: 'Сенсор Парк Оновлений',
    district: 'Личаківський',
    noiseLevel: 63,
    status: 'inactive'
  });

  response = await request('/api/sensors/6', {
    method: 'PUT',
    headers,
    body: JSON.stringify({ ...sensorData, status: 'unknown' })
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Invalid sensor data' });

  response = await request('/api/sensors/6', { method: 'DELETE' });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');

  response = await request('/api/sensors/6');
  assert.equal(response.status, 404);

  response = await request('/api/sensors', {
    method: 'POST',
    headers,
    body: JSON.stringify(sensorData)
  });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).id, 7);

  for (const id of [1, 2, 3, 4, 5, 7]) {
    response = await request(`/api/sensors/${id}`, { method: 'DELETE' });
    assert.equal(response.status, 204);
  }

  response = await request('/api/sensors/stats');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    total: 0,
    active: 0,
    inactive: 0,
    averageNoiseLevel: 0
  });

  response = await request('/unknown');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Route not found' });
});
