import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Film, ImportFilmRequest, TmdbResult } from './film.model';

@Injectable({ providedIn: 'root' })
export class FilmService {
  private http = inject(HttpClient);

  list(): Observable<Film[]> {
    return this.http.get<Film[]>('/api/films');
  }

  get(id: string): Observable<Film> {
    return this.http.get<Film>(`/api/films/${id}`);
  }

  searchTmdb(query: string, year?: number | null): Observable<TmdbResult[]> {
    let params = new HttpParams().set('query', query);
    if (year) {
      params = params.set('year', year);
    }
    return this.http.get<TmdbResult[]>('/api/tmdb/search', { params, withCredentials: true });
  }

  import(request: ImportFilmRequest): Observable<Film> {
    return this.http.post<Film>('/api/films/import', request, { withCredentials: true });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`/api/films/${id}`, { withCredentials: true });
  }
}
