const { useTestDatabase } = require('./helpers');
const request = require('supertest');
const app = require('../app');
const Film = require('../model/film-model');

useTestDatabase();

const films = [
  {
    tmdbId: 1,
    title: 'Inception',
    year: 2010,
    genres: ['Action', 'Science Fiction'],
    ratingAverage: 4.5,
    ratingCount: 2,
  },
  {
    tmdbId: 2,
    title: 'Le Fabuleux Destin d’Amélie Poulain',
    originalTitle: 'Amélie',
    year: 2001,
    genres: ['Comedy', 'Romance'],
    ratingAverage: 3,
    ratingCount: 1,
  },
  { tmdbId: 3, title: 'Interstellar', year: 2014, genres: ['Science Fiction', 'Drama'] },
  { tmdbId: 4, title: 'Tenet', year: 2020, genres: ['Action'], ratingAverage: 2, ratingCount: 4 },
];

beforeEach(async () => {
  // Create the films one by one so that their creation dates follow this order.
  for (const film of films) {
    await Film.create(film);
  }
});

async function titles(query) {
  const res = await request(app).get('/api/films').query(query).expect(200);
  return res.body.items.map((film) => film.title);
}

describe('GET /api/films filters', () => {
  it('searches the title and the original title, ignoring case', async () => {
    expect(await titles({ q: 'inter' })).toEqual(['Interstellar']);
    expect(await titles({ q: 'AMÉLIE' })).toEqual(['Le Fabuleux Destin d’Amélie Poulain']);
  });

  it('treats the search text literally', async () => {
    expect(await titles({ q: '.*' })).toEqual([]);
  });

  it('filters by genre', async () => {
    expect(await titles({ genre: 'Science Fiction' })).toEqual(['Inception', 'Interstellar']);
  });

  it('filters by year', async () => {
    expect(await titles({ year: '2001' })).toEqual(['Le Fabuleux Destin d’Amélie Poulain']);
  });

  it('filters by minimum average rating', async () => {
    expect(await titles({ minRating: '3' })).toEqual([
      'Inception',
      'Le Fabuleux Destin d’Amélie Poulain',
    ]);
  });

  it('combines the filters', async () => {
    expect(await titles({ genre: 'Action', minRating: '4' })).toEqual(['Inception']);
    expect(await titles({ q: 'in', genre: 'Drama' })).toEqual(['Interstellar']);
  });

  it('sorts by year, rating or import date', async () => {
    expect(await titles({ sort: 'year' })).toEqual([
      'Tenet',
      'Interstellar',
      'Inception',
      'Le Fabuleux Destin d’Amélie Poulain',
    ]);
    expect((await titles({ sort: 'rating' })).slice(0, 3)).toEqual([
      'Inception',
      'Le Fabuleux Destin d’Amélie Poulain',
      'Tenet',
    ]);
    expect(await titles({ sort: 'added' })).toEqual([
      'Tenet',
      'Interstellar',
      'Le Fabuleux Destin d’Amélie Poulain',
      'Inception',
    ]);
  });
});

describe('GET /api/films pagination', () => {
  it('returns the requested page', async () => {
    const res = await request(app).get('/api/films').query({ pageSize: 3, page: 2 }).expect(200);

    expect(res.body).toMatchObject({ total: 4, page: 2, pageSize: 3, totalPages: 2 });
    expect(res.body.items.map((film) => film.title)).toEqual(['Tenet']);
  });

  it('returns an empty page after the last one', async () => {
    const res = await request(app).get('/api/films').query({ page: 5 }).expect(200);

    expect(res.body).toMatchObject({ items: [], total: 4, totalPages: 1 });
  });

  it.each([
    [{ page: '0' }],
    [{ page: 'abc' }],
    [{ pageSize: '101' }],
    [{ pageSize: '2.5' }],
    [{ year: 'recent' }],
    [{ minRating: '6' }],
    [{ sort: 'popularity' }],
    [{ genre: ['Action', 'Drama'] }],
  ])('rejects the invalid parameters %p', async (query) => {
    const res = await request(app).get('/api/films').query(query).expect(400);
    expect(res.body.errorMessage).toBeTruthy();
  });
});

describe('GET /api/genres', () => {
  it('lists the genres of the catalogue once, sorted', async () => {
    const res = await request(app).get('/api/genres').expect(200);

    expect(res.body).toEqual(['Action', 'Comedy', 'Drama', 'Romance', 'Science Fiction']);
  });
});
