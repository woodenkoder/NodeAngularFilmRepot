const { useTestDatabase } = require('./helpers');
const request = require('supertest');
const SwaggerParser = require('@apidevtools/swagger-parser');
const app = require('../app');
const { spec } = require('../controller/DocsController');

useTestDatabase();

describe('API documentation', () => {
  it('is a valid OpenAPI document', async () => {
    await expect(SwaggerParser.validate(structuredClone(spec))).resolves.toBeDefined();
  });

  it('serves the specification as JSON', async () => {
    const res = await request(app).get('/api/docs/openapi.json').expect(200);

    expect(res.body.openapi).toMatch(/^3\./);
    expect(res.body.paths['/api/films']).toBeDefined();
  });

  it('serves Swagger UI', async () => {
    const res = await request(app).get('/api/docs/').expect(200);

    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('swagger-ui');
  });

  // Express answers unknown routes with an HTML "Cannot GET /..." page; our routes answer JSON.
  const operations = Object.entries(spec.paths).flatMap(([path, item]) =>
    ['get', 'post', 'put', 'delete']
      .filter((method) => item[method])
      .map((method) => [method.toUpperCase(), path]),
  );

  it.each(operations)('documents an existing route: %s %s', async (method, path) => {
    const url = path.replace(/\{[^}]+\}/g, '000000000000000000000000');
    const res = await request(app)[method.toLowerCase()](url).send({});

    expect(res.text).not.toMatch(/Cannot (GET|POST|PUT|DELETE)/);
  });
});
