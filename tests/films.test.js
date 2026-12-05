const { useTestDatabase, mockTmdb, createUser } = require('./helpers');
const request = require('supertest');
const app = require('../app');
const config = require('../config');
const Film = require('../model/film-model');
const tmdb = require('../services/tmdb');
const searchInception = require('./fixtures/tmdb-search-inception.json');
const movieInception = require('./fixtures/tmdb-movie-inception.json');

useTestDatabase();

afterEach(() => {
  jest.restoreAllMocks();
});

/**
 * Return a supertest-like client whose requests carry the token of a new user.
 */
async function loginAs(role) {
  const { auth } = await createUser({ username: role === 1 ? 'admin' : 'user', role });
  const withAuth = (method) => (url) => request(app)[method](url).set('Authorization', auth);
  return { get: withAuth('get'), post: withAuth('post'), delete: withAuth('delete') };
}

describe('TMDB client', () => {
  it('maps a TMDB movie to a film', () => {
    const film = tmdb.toFilm(movieInception);

    expect(film).toMatchObject({
      tmdbId: 27205,
      title: 'Inception',
      year: 2010,
      runtime: 148,
      genres: ['Action', 'Science Fiction', 'Adventure'],
      directors: ['Christopher Nolan'],
      tmdbRating: 8.4,
      posterUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    });
    expect(film.cast.map((member) => member.name)).toEqual([
      'Leonardo DiCaprio',
      'Joseph Gordon-Levitt',
    ]);
    expect(film.cast[1].profileUrl).toBeUndefined();
  });

  it('sends the API token as a bearer token', async () => {
    const fetchMock = mockTmdb({ '/search/movie': searchInception });

    await tmdb.searchMovies('Inception', 2010);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url.searchParams.get('query')).toBe('Inception');
    expect(url.searchParams.get('year')).toBe('2010');
    expect(options.headers.Authorization).toBe('Bearer test-tmdb-token');
    expect(url.searchParams.has('api_key')).toBe(false);
  });

  it('sends a v3 API key as a query parameter', async () => {
    const fetchMock = mockTmdb({ '/search/movie': searchInception });
    const token = config.tmdb.apiToken;
    config.tmdb.apiToken = undefined;
    config.tmdb.apiKey = 'test-v3-key';
    try {
      await tmdb.searchMovies('Inception');
    } finally {
      config.tmdb.apiToken = token;
      config.tmdb.apiKey = undefined;
    }

    const [url, options] = fetchMock.mock.calls[0];
    expect(url.searchParams.get('api_key')).toBe('test-v3-key');
    expect(options.headers.Authorization).toBeUndefined();
  });
});

describe('GET /api/tmdb/search', () => {
  it('is reserved to admins', async () => {
    const agent = await loginAs(0);

    await agent.get('/api/tmdb/search?query=Inception').expect(403);
  });

  it('returns the TMDB results', async () => {
    mockTmdb({ '/search/movie': searchInception });
    const agent = await loginAs(1);

    const res = await agent.get('/api/tmdb/search?query=Inception').expect(200);

    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ tmdbId: 27205, title: 'Inception', filmId: null });
  });

  it('tells which results are already in the catalogue', async () => {
    mockTmdb({ '/search/movie': searchInception });
    const film = await Film.create({ tmdbId: 27205, title: 'Inception' });
    const agent = await loginAs(1);

    const res = await agent.get('/api/tmdb/search?query=Inception').expect(200);

    expect(res.body[0].filmId).toBe(film.id);
  });

  it('requires a query', async () => {
    const agent = await loginAs(1);

    await agent.get('/api/tmdb/search').expect(400);
  });

  it('answers 503 when TMDB is not configured', async () => {
    const agent = await loginAs(1);
    const token = config.tmdb.apiToken;
    config.tmdb.apiToken = undefined;
    try {
      const res = await agent.get('/api/tmdb/search?query=Inception').expect(503);
      expect(res.body.errorMessage).toMatch(/TMDB_API_TOKEN/);
    } finally {
      config.tmdb.apiToken = token;
    }
  });
});

describe('POST /api/films/import', () => {
  it('is reserved to admins', async () => {
    await request(app).post('/api/films/import').send({ title: 'Inception' }).expect(401);
    const user = await loginAs(0);
    await user.post('/api/films/import').send({ title: 'Inception' }).expect(403);
  });

  it('imports the first TMDB result for a title', async () => {
    mockTmdb({ '/search/movie': searchInception, '/movie/27205': movieInception });
    const agent = await loginAs(1);

    const res = await agent.post('/api/films/import').send({ title: 'Inception' }).expect(201);

    expect(res.body).toMatchObject({ tmdbId: 27205, title: 'Inception', year: 2010 });
    expect(await Film.countDocuments()).toBe(1);
  });

  it('imports a film by TMDB id and does not duplicate it', async () => {
    mockTmdb({ '/movie/27205': movieInception });
    const agent = await loginAs(1);

    await agent.post('/api/films/import').send({ tmdbId: 27205 }).expect(201);
    await agent.post('/api/films/import').send({ tmdbId: 27205 }).expect(200);

    expect(await Film.countDocuments()).toBe(1);
  });

  it('answers 404 when TMDB finds nothing', async () => {
    mockTmdb({ '/search/movie': { page: 1, results: [], total_results: 0 } });
    const agent = await loginAs(1);

    await agent.post('/api/films/import').send({ title: 'zzzz' }).expect(404);
  });

  it('validates the body', async () => {
    const agent = await loginAs(1);

    await agent.post('/api/films/import').send({}).expect(400);
    await agent.post('/api/films/import').send({ tmdbId: 'abc' }).expect(400);
  });

  it('answers 502 when TMDB fails', async () => {
    mockTmdb({ '/movie/27205': { status: 500, body: {} } });
    const agent = await loginAs(1);

    await agent.post('/api/films/import').send({ tmdbId: 27205 }).expect(502);
  });
});

describe('films catalogue', () => {
  beforeEach(async () => {
    await Film.create(tmdb.toFilm(movieInception));
    await Film.create({ tmdbId: 1, title: 'Amélie', year: 2001 });
  });

  it('lists the films sorted by title, one page at a time', async () => {
    const res = await request(app).get('/api/films').expect(200);

    expect(res.body).toMatchObject({ total: 2, page: 1, pageSize: 20, totalPages: 1 });
    expect(res.body.items.map((film) => film.title)).toEqual(['Amélie', 'Inception']);
  });

  it('returns one film', async () => {
    const film = await Film.findOne({ tmdbId: 27205 });

    const res = await request(app).get(`/api/films/${film.id}`).expect(200);

    expect(res.body.overview).toMatch(/Cobb/);
    expect(res.body.cast[0]).toMatchObject({ name: 'Leonardo DiCaprio', character: 'Dom Cobb' });
  });

  it('answers 404 for an unknown or invalid id', async () => {
    await request(app).get('/api/films/000000000000000000000000').expect(404);
    await request(app).get('/api/films/not-an-id').expect(404);
  });

  it('lets an admin delete a film', async () => {
    const film = await Film.findOne({ tmdbId: 1 });

    await request(app).delete(`/api/films/${film.id}`).expect(401);
    const agent = await loginAs(1);
    await agent.delete(`/api/films/${film.id}`).expect(204);

    expect(await Film.countDocuments()).toBe(1);
  });
});
