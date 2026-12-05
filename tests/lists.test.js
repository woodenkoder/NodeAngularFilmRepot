const { useTestDatabase, createUser } = require('./helpers');
const request = require('supertest');
const app = require('../app');
const Film = require('../model/film-model');
const User = require('../model/user-model');

useTestDatabase();

let film;
let auth;

beforeEach(async () => {
  film = await Film.create({ tmdbId: 27205, title: 'Inception', year: 2010 });
  ({ auth } = await createUser());
});

describe('personal lists', () => {
  it('requires a token', async () => {
    await request(app).get('/api/me/lists').expect(401);
    await request(app).put(`/api/me/lists/watchlist/${film.id}`).expect(401);
  });

  it('starts with three empty lists', async () => {
    const res = await request(app).get('/api/me/lists').set('Authorization', auth).expect(200);

    expect(res.body).toEqual({ watchlist: [], favorites: [], watched: [] });
  });

  it('adds a film to each list once and returns the films', async () => {
    for (const list of ['watchlist', 'favorites', 'watched']) {
      await request(app)
        .put(`/api/me/lists/${list}/${film.id}`)
        .set('Authorization', auth)
        .expect(200);
    }
    const again = await request(app)
      .put(`/api/me/lists/favorites/${film.id}`)
      .set('Authorization', auth)
      .expect(200);
    expect(again.body).toEqual({ list: 'favorites', filmIds: [film.id] });

    const res = await request(app).get('/api/me/lists').set('Authorization', auth).expect(200);
    expect(res.body.watchlist).toHaveLength(1);
    expect(res.body.favorites[0]).toMatchObject({ title: 'Inception' });
    expect(res.body.watched).toHaveLength(1);
  });

  it('removes a film from a list', async () => {
    await request(app).put(`/api/me/lists/watchlist/${film.id}`).set('Authorization', auth);

    const res = await request(app)
      .delete(`/api/me/lists/watchlist/${film.id}`)
      .set('Authorization', auth)
      .expect(200);

    expect(res.body.filmIds).toEqual([]);
  });

  it('keeps the lists of each user separate', async () => {
    const other = await createUser({ username: 'other' });
    await request(app).put(`/api/me/lists/watchlist/${film.id}`).set('Authorization', auth);

    const res = await request(app).get('/api/me/lists').set('Authorization', other.auth);

    expect(res.body.watchlist).toEqual([]);
  });

  it('rejects an unknown list or film', async () => {
    await request(app).put(`/api/me/lists/seen/${film.id}`).set('Authorization', auth).expect(400);
    await request(app)
      .put('/api/me/lists/watchlist/000000000000000000000000')
      .set('Authorization', auth)
      .expect(404);
    await request(app)
      .put('/api/me/lists/watchlist/not-an-id')
      .set('Authorization', auth)
      .expect(404);
  });

  it('removes a deleted film from every list', async () => {
    const admin = await createUser({ username: 'admin', role: 1 });
    await request(app).put(`/api/me/lists/favorites/${film.id}`).set('Authorization', auth);

    await request(app).delete(`/api/films/${film.id}`).set('Authorization', admin.auth).expect(204);

    const user = await User.findOne({ username: 'user' });
    expect(user.favorites).toHaveLength(0);
  });
});
