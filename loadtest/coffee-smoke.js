// loadtest/coffee-smoke.js
import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  vus: 5,
  duration: '20s',
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const res1 = http.get(`${BASE_URL}/health`);
  check(res1, { 'health is 200': (r) => r.status === 200 });

  const res2 = http.get(`${BASE_URL}/coffees`);
  check(res2, { 'coffees is 200': (r) => r.status === 200 });

  const payload = JSON.stringify({ coffeeId: 1, quantity: 1 });
  const headers = { 'Content-Type': 'application/json' };
  const res3 = http.post(`${BASE_URL}/order`, payload, { headers });
  check(res3, { 'order status is 201 or gated': (r) => [201,403,503].includes(r.status) });

  sleep(1);
}
