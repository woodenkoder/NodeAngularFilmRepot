const config = require('../config');

const API_URL = 'https://api.themoviedb.org/3';
const IMAGE_URL = 'https://image.tmdb.org/t/p';
const CAST_SIZE = 10;

class TmdbError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'TmdbError';
    this.status = status;
  }
}

function isConfigured() {
  return Boolean(config.tmdb.apiToken || config.tmdb.apiKey);
}

function imageUrl(path, size) {
  return path ? `${IMAGE_URL}/${size}${path}` : undefined;
}

async function request(path, params = {}) {
  if (!isConfigured()) {
    throw new TmdbError('TMDB is not configured: set TMDB_API_TOKEN or TMDB_API_KEY.', 503);
  }
  const url = new URL(API_URL + path);
  const headers = { Accept: 'application/json' };
  if (config.tmdb.apiToken) {
    // API Read Access Token (v4 auth), preferred
    headers.Authorization = `Bearer ${config.tmdb.apiToken}`;
  } else {
    // API key (v3 auth)
    url.searchParams.set('api_key', config.tmdb.apiKey);
  }
  for (const [key, value] of Object.entries({ language: config.tmdb.language, ...params })) {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, value);
    }
  }
  let response;
  try {
    response = await fetch(url, { headers });
  } catch (err) {
    throw new TmdbError(`Could not reach TMDB: ${err.message}`, 502);
  }
  if (response.status === 404) {
    throw new TmdbError('Film not found on TMDB.', 404);
  }
  if (!response.ok) {
    throw new TmdbError(`TMDB answered with status ${response.status}.`, 502);
  }
  return response.json();
}

/**
 * Search films by title. Returns a short summary of each result.
 */
async function searchMovies(query, year) {
  const data = await request('/search/movie', { query, year, include_adult: 'false' });
  return data.results.map((movie) => ({
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    releaseDate: movie.release_date || undefined,
    overview: movie.overview,
    posterUrl: imageUrl(movie.poster_path, 'w185'),
    tmdbRating: movie.vote_average,
  }));
}

/**
 * Convert a TMDB movie (with credits) into the fields of our Film model.
 */
function toFilm(movie) {
  const releaseDate = movie.release_date ? new Date(movie.release_date) : undefined;
  const cast = (movie.credits?.cast ?? [])
    .slice()
    .sort((a, b) => a.order - b.order)
    .slice(0, CAST_SIZE)
    .map((member) => ({
      name: member.name,
      character: member.character,
      profileUrl: imageUrl(member.profile_path, 'w185'),
    }));
  const directors = (movie.credits?.crew ?? [])
    .filter((member) => member.job === 'Director')
    .map((member) => member.name);

  return {
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    overview: movie.overview,
    releaseDate,
    year: releaseDate ? releaseDate.getUTCFullYear() : undefined,
    runtime: movie.runtime || undefined,
    posterUrl: imageUrl(movie.poster_path, 'w500'),
    genres: (movie.genres ?? []).map((genre) => genre.name),
    cast,
    directors,
    tmdbRating: movie.vote_average,
    tmdbVoteCount: movie.vote_count,
  };
}

/**
 * Fetch a film with its credits and map it to our Film model.
 */
async function getMovie(tmdbId) {
  const movie = await request(`/movie/${encodeURIComponent(tmdbId)}`, {
    append_to_response: 'credits',
  });
  return toFilm(movie);
}

module.exports = { isConfigured, searchMovies, getMovie, toFilm, TmdbError };
