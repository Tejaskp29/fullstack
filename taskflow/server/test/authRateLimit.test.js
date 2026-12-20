import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {loginIpRateLimit, loginAccountRateLimit} from '../src/middleware/authRateLimit.js';

async function checkLimit(middleware, attempts, body = {}) {
  const app = express();
  app.use(express.json());
  app.post('/login', middleware, (req, res) => res.status(401).end());
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));

  try {
    const address = server.address();
    const statuses = [];
    for (let i = 0; i < attempts; i += 1) {
      const response = await fetch(`http://127.0.0.1:${address.port}/login`, {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(body),
      });
      statuses.push(response.status);
    }
    return statuses;
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test('login IP limiter throttles repeated failed attempts', async () => {
  const statuses = await checkLimit(loginIpRateLimit, 11);
  assert.deepEqual(statuses.slice(0, 10), Array(10).fill(401));
  assert.equal(statuses[10], 429);
});

test('login account limiter throttles attempts across the same account key', async () => {
  const statuses = await checkLimit(loginAccountRateLimit, 31, {email: 'Person@Example.com'});
  assert.deepEqual(statuses.slice(0, 30), Array(30).fill(401));
  assert.equal(statuses[30], 429);
});
