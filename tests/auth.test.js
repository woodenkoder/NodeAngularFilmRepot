const { useTestDatabase, createUser } = require('./helpers');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../model/user-model');

useTestDatabase();

const alice = {
  username: 'alice',
  password: 'S3cret!pass',
  name: 'Liddell',
  firstname: 'Alice',
  email: 'alice@example.com',
};

describe('POST /api/auth/register', () => {
  it('creates a user, hashes the password and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(alice).expect(201);

    expect(res.body.user).toMatchObject({ username: 'alice', role: 0, email: 'alice@example.com' });
    expect(res.body.user.password).toBeUndefined();
    expect(jwt.decode(res.body.token)).toMatchObject({ username: 'alice', role: 0 });

    const saved = await User.findOne({ username: 'alice' });
    expect(saved.password).not.toBe(alice.password);
  });

  it('rejects a username that is already taken', async () => {
    await request(app).post('/api/auth/register').send(alice).expect(201);
    await request(app).post('/api/auth/register').send(alice).expect(409);
  });

  it('rejects a short password and a missing username', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ ...alice, password: 'short' })
      .expect(400);
    await request(app)
      .post('/api/auth/register')
      .send({ ...alice, username: ' ' })
      .expect(400);
  });

  it('rejects an invalid email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ ...alice, email: 'not-an-email' })
      .expect(400);
  });

  it('cannot be used to create an admin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...alice, role: 1 })
      .expect(201);

    expect(res.body.user.role).toBe(0);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(alice);
  });

  it('returns a token with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: alice.password })
      .expect(200);

    expect(res.body.user.username).toBe('alice');
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('refuses a wrong password and an unknown user', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'nope' })
      .expect(401);
    await request(app).post('/api/auth/login').send({ username: 'bob', password: 'x' }).expect(401);
  });

  it('requires a username and a password', async () => {
    await request(app).post('/api/auth/login').send({}).expect(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the current user', async () => {
    const { auth } = await createUser({ username: 'bob' });

    const res = await request(app).get('/api/auth/me').set('Authorization', auth).expect(200);

    expect(res.body).toMatchObject({ username: 'bob', role: 0 });
    expect(res.body.password).toBeUndefined();
  });

  it('answers 401 without a token, with a bad token or an expired token', async () => {
    const { user } = await createUser({ username: 'bob' });
    const expired = jwt.sign(
      { sub: user.id, exp: Math.floor(Date.now() / 1000) - 10 },
      'test-secret',
    );
    const forged = jwt.sign({ sub: user.id, role: 1 }, 'another-secret');

    await request(app).get('/api/auth/me').expect(401);
    await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage').expect(401);
    await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`).expect(401);
    await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`).expect(401);
  });
});
