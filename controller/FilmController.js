const express = require('express');
const mongoose = require('mongoose');
const Film = require('../model/film-model');
const User = require('../model/user-model');
const Review = require('../model/review-model');
const tmdb = require('../services/tmdb');
const { parseFilmQuery, FilmQueryError } = require('../services/film-query');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

function sendError(res, err) {
  if (err instanceof tmdb.TmdbError) {
    return res.status(err.status).json({ errorMessage: err.message });
  }
  return res.status(500).json({ errorMessage: 'Unexpected error.' });
}

/**
 * List the films of the catalogue, one page at a time.
 * Query parameters: q, genre, year, minRating, sort, page, pageSize.
 */
router.get('/films', async (req, res) => {
  let query;
  try {
    query = parseFilmQuery(req.query);
  } catch (err) {
    if (err instanceof FilmQueryError) {
      return res.status(400).json({ errorMessage: err.message });
    }
    throw err;
  }
  const { filter, sort, page, pageSize } = query;
  const [items, total] = await Promise.all([
    Film.find(filter)
      .sort(sort)
      .skip((page - 1) * pageSize)
      .limit(pageSize),
    Film.countDocuments(filter),
  ]);
  return res.json({ items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
});

/**
 * List the genres of the films in the catalogue, sorted by name.
 */
router.get('/genres', async (req, res) => {
  const genres = await Film.distinct('genres');
  res.json(genres.sort((a, b) => a.localeCompare(b)));
});

/**
 * Search films on TMDB (admin only).
 */
router.get('/tmdb/search', requireAdmin, async (req, res) => {
  const query = String(req.query.query ?? '').trim();
  if (!query) {
    return res.status(400).json({ errorMessage: 'The query parameter is required.' });
  }
  try {
    const results = await tmdb.searchMovies(query, req.query.year);
    // Tell which results are already in the catalogue.
    const films = await Film.find(
      { tmdbId: { $in: results.map((result) => result.tmdbId) } },
      'tmdbId',
    );
    const filmIds = new Map(films.map((film) => [film.tmdbId, film.id]));
    return res.json(
      results.map((result) => ({ ...result, filmId: filmIds.get(result.tmdbId) ?? null })),
    );
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * Import a film from TMDB (admin only).
 * Body: { tmdbId } or { title, year? } (the first TMDB result is imported).
 */
router.post('/films/import', requireAdmin, async (req, res) => {
  const { tmdbId, title, year } = req.body ?? {};
  try {
    let id = Number(tmdbId);
    if (!tmdbId) {
      if (!title || !String(title).trim()) {
        return res.status(400).json({ errorMessage: 'Provide a tmdbId or a title.' });
      }
      const [first] = await tmdb.searchMovies(String(title).trim(), year);
      if (!first) {
        return res.status(404).json({ errorMessage: 'No film found on TMDB for this title.' });
      }
      id = first.tmdbId;
    } else if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ errorMessage: 'tmdbId must be a positive integer.' });
    }

    const existing = await Film.findOne({ tmdbId: id });
    if (existing) {
      return res.status(200).json(existing);
    }
    const film = await Film.create(await tmdb.getMovie(id));
    return res.status(201).json(film);
  } catch (err) {
    return sendError(res, err);
  }
});

/**
 * Get one film.
 */
router.get('/films/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ errorMessage: 'Film not found.' });
  }
  const film = await Film.findById(req.params.id);
  if (!film) {
    return res.status(404).json({ errorMessage: 'Film not found.' });
  }
  return res.json(film);
});

/**
 * Remove a film from the catalogue (admin only).
 */
router.delete('/films/:id', requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ errorMessage: 'Film not found.' });
  }
  const film = await Film.findByIdAndDelete(req.params.id);
  if (!film) {
    return res.status(404).json({ errorMessage: 'Film not found.' });
  }
  // Remove the film from every user list, and delete its reviews.
  const pull = Object.fromEntries(User.LISTS.map((list) => [list, film._id]));
  await User.updateMany({}, { $pull: pull });
  await Review.deleteMany({ film: film._id });
  return res.status(204).end();
});

module.exports = router;
