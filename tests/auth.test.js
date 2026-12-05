process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'test-secret';

const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const db = require('../db');
const app = require('../app');
const User = require('../model/user-model');

let mongo;

const alice = {
  username: 'alice',
  password: 'S3cret!pass',
  name: 'Liddell',
  firstname: 'Alice',
  email: 'alice@example.com',
};

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await db.connect(mongo.getUri());
  await User.init();
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await db.disconnect();
  await mongo.stop();
});

describe('POST /api/registers', () => {
  it('creates a user and stores a hashed password', async () => {
    const res = await request(app).post('/api/registers').send(alice);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ username: 'alice' });

    const saved = await User.findOne({ username: 'alice' });
    expect(saved).not.toBeNull();
    expect(saved.password).not.toBe(alice.password);
  });

  it('rejects a username that is already taken', async () => {
    await request(app).post('/api/registers').send(alice);
    const res = await request(app).post('/api/registers').send(alice);

    expect(res.status).toBe(401);
  });

  it('rejects an invalid email', async () => {
    const res = await request(app)
      .post('/api/registers')
      .send({ ...alice, email: 'not-an-email' });

    expect(res.status).toBe(400);
  });
});

describe('session routes', () => {
  beforeEach(async () => {
    await request(app).post('/api/registers').send(alice);
  });

  it('logs in with valid credentials', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'alice', password: alice.password });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user: 'alice', role: 0 });
  });

  it('refuses a wrong password', async () => {
    const res = await request(app).post('/api/login').send({ username: 'alice', password: 'nope' });

    expect(res.status).toBe(401);
  });

  it('refuses an unknown user', async () => {
    const res = await request(app).post('/api/login').send({ username: 'bob', password: 'x' });

    expect(res.status).toBe(401);
  });

  it('reports the logged-in status and logs out', async () => {
    const agent = request.agent(app);

    expect((await agent.get('/api/login')).body).toEqual({ loggedIn: false });

    await agent.post('/api/login').send({ username: 'alice', password: alice.password });
    expect((await agent.get('/api/login')).body).toEqual({ loggedIn: true });

    const logout = await agent.post('/api/logout');
    expect(logout.status).toBe(200);
    expect((await agent.get('/api/login')).body).toEqual({ loggedIn: false });
  });

  it('GET /api/balance requires a session', async () => {
    const res = await request(app).get('/api/balance');

    expect(res.status).toBe(403);
    expect(res.body.errorMessage).toBe('You must be logged in.');
  });

  it('GET /api/balance denies non-admin users', async () => {
    const agent = request.agent(app);
    await agent.post('/api/login').send({ username: 'alice', password: alice.password });

    const res = await agent.get('/api/balance');
    expect(res.status).toBe(403);
    expect(res.body.errorMessage).toBe('Access Denied.');
  });

  it('GET /api/balance authorizes admin users', async () => {
    await User.updateOne({ username: 'alice' }, { role: 1 });
    const agent = request.agent(app);
    await agent.post('/api/login').send({ username: 'alice', password: alice.password });

    const res = await agent.get('/api/balance');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: 'Authorized' });
  });
});
