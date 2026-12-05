// No useTestDatabase() here: the app is never connected to MongoDB.
require('./helpers');
const request = require('supertest');
const app = require('../app');

describe('GET /api/health without a database', () => {
  it('answers 503', async () => {
    const res = await request(app).get('/api/health').expect(503);
    expect(res.body).toEqual({ status: 'error', database: 'disconnected' });
  });
});
