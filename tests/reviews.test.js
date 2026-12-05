const { useTestDatabase, createUser } = require('./helpers');
const request = require('supertest');
const app = require('../app');
const Film = require('../model/film-model');
const Review = require('../model/review-model');

useTestDatabase();

let film;
let alice;
let bob;

beforeEach(async () => {
  film = await Film.create({ tmdbId: 27205, title: 'Inception', year: 2010 });
  alice = await createUser({ username: 'alice' });
  bob = await createUser({ username: 'bob' });
});

const reviewsUrl = () => `/api/films/${film.id}/reviews`;

function rate(user, body) {
  return request(app).put(`${reviewsUrl()}/me`).set('Authorization', user.auth).send(body);
}

describe('reviews', () => {
  it('lists no review for a new film', async () => {
    const res = await request(app).get(reviewsUrl()).expect(200);
    expect(res.body).toEqual([]);
  });

  it('answers 404 for an unknown film', async () => {
    await request(app).get('/api/films/000000000000000000000000/reviews').expect(404);
    await request(app).get('/api/films/not-an-id/reviews').expect(404);
    await request(app)
      .put('/api/films/000000000000000000000000/reviews/me')
      .set('Authorization', alice.auth)
      .send({ rating: 4 })
      .expect(404);
  });

  it('requires a token to rate a film', async () => {
    await request(app).put(`${reviewsUrl()}/me`).send({ rating: 4 }).expect(401);
  });

  it.each([[0], [6], [3.5], ['4'], [undefined]])('rejects the rating %p', async (rating) => {
    await rate(alice, { rating }).expect(400);
  });

  it('rejects a comment that is too long', async () => {
    await rate(alice, { rating: 4, comment: 'a'.repeat(2001) }).expect(400);
  });

  it('creates a review, then updates it instead of adding a second one', async () => {
    const created = await rate(alice, { rating: 4, comment: 'Great.' }).expect(201);
    expect(created.body).toMatchObject({
      rating: 4,
      comment: 'Great.',
      film: film.id,
      user: { _id: alice.user.id, username: 'alice' },
    });

    const updated = await rate(alice, { rating: 2 }).expect(200);
    expect(updated.body).toMatchObject({ _id: created.body._id, rating: 2, comment: '' });
    expect(await Review.countDocuments()).toBe(1);
  });

  it('lists the reviews with the author username only', async () => {
    await rate(alice, { rating: 4, comment: 'Great.' });
    await rate(bob, { rating: 5 });

    const res = await request(app).get(reviewsUrl()).expect(200);

    expect(res.body.map((review) => review.user.username)).toEqual(['bob', 'alice']);
    expect(res.body[0].user).toEqual({ _id: bob.user.id, username: 'bob' });
  });

  it('keeps the average rating of the film up to date', async () => {
    await rate(alice, { rating: 4 });
    await rate(bob, { rating: 5 });
    let res = await request(app).get(`/api/films/${film.id}`).expect(200);
    expect(res.body).toMatchObject({ ratingAverage: 4.5, ratingCount: 2 });

    await rate(bob, { rating: 1 });
    res = await request(app).get(`/api/films/${film.id}`).expect(200);
    expect(res.body).toMatchObject({ ratingAverage: 2.5, ratingCount: 2 });
  });

  it('lets the author delete their review and updates the average', async () => {
    const { body: review } = await rate(alice, { rating: 4 });

    await request(app)
      .delete(`${reviewsUrl()}/${review._id}`)
      .set('Authorization', alice.auth)
      .expect(204);

    const res = await request(app).get(`/api/films/${film.id}`).expect(200);
    expect(res.body).toMatchObject({ ratingAverage: null, ratingCount: 0 });
  });

  it("forbids deleting someone else's review, except for admins", async () => {
    const { body: review } = await rate(alice, { rating: 4 });
    const admin = await createUser({ username: 'admin', role: 1 });

    await request(app)
      .delete(`${reviewsUrl()}/${review._id}`)
      .set('Authorization', bob.auth)
      .expect(403);
    await request(app)
      .delete(`${reviewsUrl()}/${review._id}`)
      .set('Authorization', admin.auth)
      .expect(204);
  });

  it('answers 404 when deleting an unknown review', async () => {
    await request(app)
      .delete(`${reviewsUrl()}/000000000000000000000000`)
      .set('Authorization', alice.auth)
      .expect(404);
  });

  it('deletes the reviews of a deleted film', async () => {
    await rate(alice, { rating: 4 });
    const admin = await createUser({ username: 'admin', role: 1 });

    await request(app).delete(`/api/films/${film.id}`).set('Authorization', admin.auth).expect(204);

    expect(await Review.countDocuments()).toBe(0);
  });
});
