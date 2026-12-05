import { Film, Page } from './film.model';

/** Film used by the unit tests. */
export const inception: Film = {
  _id: '64b000000000000000000001',
  tmdbId: 27205,
  title: 'Inception',
  originalTitle: 'Inception',
  overview: 'Cobb, a skilled thief who commits corporate espionage…',
  releaseDate: '2010-07-15T00:00:00.000Z',
  year: 2010,
  runtime: 148,
  posterUrl: 'https://image.tmdb.org/t/p/w500/poster.jpg',
  genres: ['Action', 'Science Fiction'],
  cast: [{ name: 'Leonardo DiCaprio', character: 'Dom Cobb' }],
  directors: ['Christopher Nolan'],
  tmdbRating: 8.4,
  tmdbVoteCount: 36000,
};

/** Wrap films in a single page, as returned by GET /api/films. */
export function pageOf(items: Film[], page = 1, pageSize = 24): Page<Film> {
  return {
    items,
    total: items.length,
    page,
    pageSize,
    totalPages: Math.ceil(items.length / pageSize),
  };
}
