process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.TMDB_API_TOKEN = 'test-tmdb-token';
// Do not serve a local front-end build in the tests, unless a test file chooses a folder.
process.env.FRONTEND_DIR ??= require('node:path').join(__dirname, 'no-frontend');

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const db = require('../db');

/**
 * Start an in-memory MongoDB for the current test file and empty it after each test.
 */
function useTestDatabase() {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await db.connect(mongo.getUri());
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });

  afterEach(async () => {
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
  });

  afterAll(async () => {
    await db.disconnect();
    await mongo.stop();
  });
}

/**
 * Mock the global fetch so that each TMDB path answers with the given JSON body.
 * `routes` maps a path prefix (e.g. "/search/movie") to a body or to a { status, body } object.
 */
function mockTmdb(routes) {
  return jest.spyOn(global, 'fetch').mockImplementation(async (url) => {
    const { pathname } = new URL(url);
    const path = pathname.replace(/^\/3/, '');
    const match = Object.keys(routes).find((prefix) => path.startsWith(prefix));
    const route = match ? routes[match] : { status: 404, body: { status_message: 'Not found' } };
    const { status = 200, body } = route.body !== undefined ? route : { body: route };
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

module.exports = { useTestDatabase, mockTmdb };

/**
 * Create a user and return it with an "Authorization" header value for it.
 */
async function createUser({ username = 'user', role = 0 } = {}) {
  const User = require('../model/user-model');
  const { signToken } = require('../middleware/auth');
  const user = await User.create({
    username,
    password: 'password',
    email: `${username}@example.com`,
    role,
  });
  return { user, auth: `Bearer ${signToken(user)}` };
}

module.exports.createUser = createUser;
