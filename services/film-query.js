/**
 * Turn the query string of GET /api/films into a MongoDB filter, a sort and a page.
 */

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

const SORTS = {
  title: { title: 1 },
  year: { year: -1, title: 1 },
  rating: { ratingAverage: -1, ratingCount: -1, title: 1 },
  added: { createdAt: -1, _id: -1 },
};

class FilmQueryError extends Error {}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Read an optional integer parameter, between min and max. */
function readInteger(query, name, { min, max, fallback }) {
  const raw = query[name];
  if (raw === undefined || raw === '') {
    return fallback;
  }
  const value = Number(raw);
  if (typeof raw !== 'string' || !Number.isInteger(value) || value < min || value > max) {
    throw new FilmQueryError(`${name} must be an integer from ${min} to ${max}.`);
  }
  return value;
}

/** Read an optional text parameter. */
function readText(query, name) {
  const raw = query[name];
  if (raw === undefined) {
    return '';
  }
  if (typeof raw !== 'string') {
    throw new FilmQueryError(`${name} must be a single value.`);
  }
  return raw.trim();
}

/**
 * Parse the query parameters: q, genre, year, minRating, sort, page and pageSize.
 * Throws a FilmQueryError when a parameter is invalid.
 */
function parseFilmQuery(query) {
  const filter = {};

  const q = readText(query, 'q');
  if (q) {
    const pattern = new RegExp(escapeRegExp(q), 'i');
    filter.$or = [{ title: pattern }, { originalTitle: pattern }];
  }

  const genre = readText(query, 'genre');
  if (genre) {
    filter.genres = genre;
  }

  const year = readInteger(query, 'year', { min: 1800, max: 2200 });
  if (year !== undefined) {
    filter.year = year;
  }

  const minRating = readInteger(query, 'minRating', { min: 1, max: 5 });
  if (minRating !== undefined) {
    filter.ratingAverage = { $gte: minRating };
  }

  const sortName = readText(query, 'sort') || 'title';
  if (!SORTS[sortName]) {
    throw new FilmQueryError(`sort must be one of: ${Object.keys(SORTS).join(', ')}.`);
  }

  const page = readInteger(query, 'page', { min: 1, max: 100000, fallback: 1 });
  const pageSize = readInteger(query, 'pageSize', {
    min: 1,
    max: MAX_PAGE_SIZE,
    fallback: DEFAULT_PAGE_SIZE,
  });

  return { filter, sort: SORTS[sortName], page, pageSize };
}

module.exports = { parseFilmQuery, FilmQueryError, SORTS, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE };
