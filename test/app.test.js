// test/app.test.js
const request = require('supertest');
const { expect } = require('chai');

// Use fresh module for each test to allow env flag changes
function loadApp() {
  delete require.cache[require.resolve('../app')];
  delete require.cache[require.resolve('../src/flags')];
  return require('../app');
}

describe('Coffee Delivery Service API', () => {
  it('GET /health returns ok', async () => {
    const app = loadApp();
    const res = await request(app).get('/health');
    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal('ok');
  });

  it('GET /coffees returns list', async () => {
    const app = loadApp();
    const res = await request(app).get('/coffees');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array').that.is.not.empty;
  });

  it('POST /order places an order when enabled', async () => {
    process.env.ENABLE_ORDERS = 'true';
    const app = loadApp();
    const res = await request(app).post('/order').send({ coffeeId: 1, quantity: 2 });
    expect(res.status).to.equal(201);
    expect(res.body).to.include({ coffeeId: 1, quantity: 2 });
    expect(res.body.total).to.equal(10);
  });

  it('POST /order respects READONLY_MODE', async () => {
    process.env.ENABLE_ORDERS = 'true';
    process.env.READONLY_MODE = 'true';
    const app = loadApp();
    const res = await request(app).post('/order').send({ coffeeId: 1, quantity: 1 });
    expect(res.status).to.equal(403);
    expect(res.body.error).to.match(/Read-only/);
    delete process.env.READONLY_MODE;
  });

  it('POST /order returns 404 for bad coffeeId', async () => {
    process.env.ENABLE_ORDERS = 'true';
    const app = loadApp();
    const res = await request(app).post('/order').send({ coffeeId: 999, quantity: 1 });
    expect(res.status).to.equal(404);
  });

  it('POST /order returns 400 for invalid payload', async () => {
    process.env.ENABLE_ORDERS = 'true';
    const app = loadApp();
    const res = await request(app).post('/order').send({ quantity: -1 });
    expect(res.status).to.equal(400);
  });

  it('POST /order disabled via flag', async () => {
    process.env.ENABLE_ORDERS = 'false';
    const app = loadApp();
    const res = await request(app).post('/order').send({ coffeeId: 1, quantity: 1 });
    expect(res.status).to.equal(503);
  });

  it('GET /orders returns array', async () => {
    const app = loadApp();
    const res = await request(app).get('/orders');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
  });
});
