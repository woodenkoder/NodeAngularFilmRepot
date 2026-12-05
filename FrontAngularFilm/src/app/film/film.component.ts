import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { FilmService } from './film.service';
import { Film, FilmQuery, FilmSort, Page } from './film.model';

export const DEFAULT_PAGE_SIZE = 24;
const SORTS: FilmSort[] = ['title', 'year', 'rating', 'added'];

/** Read the film query from the URL query parameters. */
export function queryFromParams(params: ParamMap): FilmQuery {
  const integer = (name: string) => {
    const value = Number(params.get(name));
    return Number.isInteger(value) && value > 0 ? value : undefined;
  };
  const sort = params.get('sort') as FilmSort;
  return {
    q: params.get('q') ?? undefined,
    genre: params.get('genre') ?? undefined,
    year: integer('year'),
    minRating: integer('minRating'),
    sort: SORTS.includes(sort) ? sort : 'title',
    page: integer('page') ?? 1,
    pageSize: integer('pageSize') ?? DEFAULT_PAGE_SIZE,
  };
}

/** Write the film query as URL query parameters, leaving out empty and default values. */
export function paramsFromQuery(query: FilmQuery): Params {
  const defaults: FilmQuery = { sort: 'title', page: 1, pageSize: DEFAULT_PAGE_SIZE };
  const params: Params = {};
  for (const [key, value] of Object.entries(query)) {
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      defaults[key as keyof FilmQuery] !== value
    ) {
      params[key] = value;
    }
  }
  return params;
}

@Component({
  selector: 'app-film',
  templateUrl: './film.component.html',
  styleUrls: ['./film.component.css'],
  imports: [RouterLink, DecimalPipe, FormsModule, MatPaginator],
})
export class FilmComponent {
  private filmService = inject(FilmService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly sorts: { value: FilmSort; label: string }[] = [
    { value: 'title', label: 'Title' },
    { value: 'year', label: 'Newest' },
    { value: 'rating', label: 'Best rated' },
    { value: 'added', label: 'Recently added' },
  ];
  readonly ratings = [4, 3, 2, 1];
  readonly pageSizes = [12, 24, 48, 96];

  query = signal<FilmQuery>({});
  page = signal<Page<Film> | null>(null);
  genres = signal<string[]>([]);
  loading = signal(true);
  error = signal(false);

  /** Text of the search field, sent to the URL after a short pause. */
  searchText = '';
  private searchText$ = new Subject<string>();

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const query = queryFromParams(params);
      this.query.set(query);
      this.searchText = query.q ?? '';
      this.load(query);
    });
    this.searchText$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((q) => this.update({ q: q.trim() }));
    this.filmService.genres().subscribe((genres) => this.genres.set(genres));
  }

  get filtered(): boolean {
    const { q, genre, year, minRating } = this.query();
    return Boolean(q || genre || year || minRating);
  }

  onSearch(text: string) {
    this.searchText$.next(text);
  }

  /** Change some parameters and go back to the first page. */
  update(changes: FilmQuery) {
    this.navigate({ ...this.query(), page: 1, ...changes });
  }

  onPage(event: PageEvent) {
    this.navigate({ ...this.query(), page: event.pageIndex + 1, pageSize: event.pageSize });
  }

  reset() {
    this.navigate({ pageSize: this.query().pageSize });
  }

  private navigate(query: FilmQuery) {
    this.router.navigate([], { relativeTo: this.route, queryParams: paramsFromQuery(query) });
  }

  private load(query: FilmQuery) {
    this.loading.set(true);
    this.filmService.list(query).subscribe({
      next: (page) => {
        this.page.set(page);
        this.error.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
