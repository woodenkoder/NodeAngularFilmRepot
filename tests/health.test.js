const { useTestDatabase } = require('./helpers');
const request = require('supertest');
const app = require('../app');

useTestDatabase();

describe('GET /api/health', () => {
  it('reports a connected database', async () => {
    const res = await request(app).get('/api/health').expect(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });
});
