import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Film, FilmQuery, ImportFilmRequest, Page, TmdbResult } from './film.model';

@Injectable({ providedIn: 'root' })
export class FilmService {
  private http = inject(HttpClient);

  /** Get a page of films. Empty parameters are left out. */
  list(query: FilmQuery = {}): Observable<Page<Film>> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value);
      }
    }
    return this.http.get<Page<Film>>('/api/films', { params });
  }

  genres(): Observable<string[]> {
    return this.http.get<string[]>('/api/genres');
  }

  get(id: string): Observable<Film> {
    return this.http.get<Film>(`/api/films/${id}`);
  }

  searchTmdb(query: string, year?: number | null): Observable<TmdbResult[]> {
    let params = new HttpParams().set('query', query);
    if (year) {
      params = params.set('year', year);
    }
    return this.http.get<TmdbResult[]>('/api/tmdb/search', { params });
  }

  import(request: ImportFilmRequest): Observable<Film> {
    return this.http.post<Film>('/api/films/import', request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`/api/films/${id}`);
  }
}
