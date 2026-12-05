const path = require('node:path');

process.env.FRONTEND_DIR = path.join(__dirname, 'fixtures', 'frontend');

const { useTestDatabase } = require('./helpers');
const request = require('supertest');
const app = require('../app');

useTestDatabase();

describe('front end served by Express', () => {
  it('serves index.html on /', async () => {
    const res = await request(app).get('/').expect(200);

    expect(res.text).toContain('<app-root>');
    expect(res.headers['cache-control']).toBe('no-cache');
  });

  it('serves the static files', async () => {
    const res = await request(app).get('/main-ABC123.js').expect(200);

    expect(res.text).toContain('console.log');
  });

  it('never lets the browser keep the service worker manifest without checking', async () => {
    const res = await request(app).get('/ngsw.json').expect(200);
    expect(res.headers['cache-control']).toBe('no-cache');
  });

  it('answers client-side routes with index.html', async () => {
    const res = await request(app).get('/film/123?genre=Drama').expect(200);
    expect(res.text).toContain('<app-root>');
    await request(app).head('/film/123').expect(200);
  });

  it('keeps answering the API routes', async () => {
    const res = await request(app).get('/api/films').expect(200);
    expect(res.body.items).toEqual([]);
  });

  it('does not answer unknown API routes with index.html', async () => {
    const res = await request(app).get('/api/unknown').expect(404);
    expect(res.text).not.toContain('<app-root>');
  });
});
