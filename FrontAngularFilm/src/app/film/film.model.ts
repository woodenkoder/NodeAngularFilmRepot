export interface CastMember {
  name: string;
  character?: string;
  profileUrl?: string;
}

export interface Film {
  _id: string;
  tmdbId: number;
  title: string;
  originalTitle?: string;
  overview?: string;
  releaseDate?: string;
  year?: number;
  runtime?: number;
  posterUrl?: string;
  genres: string[];
  cast: CastMember[];
  directors: string[];
  tmdbRating?: number;
  tmdbVoteCount?: number;
  /** Average of the users' ratings, from 1 to 5, or null without ratings. */
  ratingAverage?: number | null;
  ratingCount?: number;
}

/** A search result returned by GET /api/tmdb/search. */
export interface TmdbResult {
  tmdbId: number;
  title: string;
  originalTitle?: string;
  releaseDate?: string;
  overview?: string;
  posterUrl?: string;
  tmdbRating?: number;
  /** Id of the film in the catalogue when it is already imported, otherwise null. */
  filmId: string | null;
}

export interface ImportFilmRequest {
  tmdbId?: number;
  title?: string;
  year?: number;
}

export type FilmSort = 'title' | 'year' | 'rating' | 'added';

/** Query parameters of GET /api/films. */
export interface FilmQuery {
  q?: string;
  genre?: string;
  year?: number;
  minRating?: number;
  sort?: FilmSort;
  page?: number;
  pageSize?: number;
}

/** A page of results, as returned by GET /api/films. */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
