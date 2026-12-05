import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Film } from '../film/film.model';

export type ListName = 'watchlist' | 'favorites' | 'watched';

export const LIST_NAMES: ListName[] = ['watchlist', 'favorites', 'watched'];

export type UserLists = Record<ListName, Film[]>;

interface ListUpdate {
  list: ListName;
  filmIds: string[];
}

/** Personal film lists of the current user. */
@Injectable({ providedIn: 'root' })
export class ListsService {
  private http = inject(HttpClient);

  /** Film ids of each list, used to show the state of the list buttons. */
  readonly filmIds = signal<Record<ListName, string[]>>({
    watchlist: [],
    favorites: [],
    watched: [],
  });

  load(): Observable<UserLists> {
    return this.http.get<UserLists>('/api/me/lists').pipe(
      tap((lists) =>
        this.filmIds.set({
          watchlist: lists.watchlist.map((film) => film._id),
          favorites: lists.favorites.map((film) => film._id),
          watched: lists.watched.map((film) => film._id),
        }),
      ),
    );
  }

  contains(list: ListName, filmId: string): boolean {
    return this.filmIds()[list].includes(filmId);
  }

  toggle(list: ListName, filmId: string): Observable<ListUpdate> {
    const method = this.contains(list, filmId) ? 'delete' : 'put';
    return this.http
      .request<ListUpdate>(method, `/api/me/lists/${list}/${filmId}`)
      .pipe(tap((res) => this.filmIds.update((ids) => ({ ...ids, [res.list]: res.filmIds }))));
  }

  clear(): void {
    this.filmIds.set({ watchlist: [], favorites: [], watched: [] });
  }
}
