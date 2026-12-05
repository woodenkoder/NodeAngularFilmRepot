import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ToastrService } from 'ngx-toastr';
import { FilmService } from '../film/film.service';
import { Film, Page, TmdbResult } from '../film/film.model';

@Component({
  selector: 'app-film-settings',
  templateUrl: './film-settings.component.html',
  styleUrls: ['./film-settings.component.css'],
  imports: [FormsModule, RouterLink, MatPaginator],
})
export class FilmSettingsComponent implements OnInit {
  private filmService = inject(FilmService);
  private toastr = inject(ToastrService);

  query = '';
  year: number | null = null;
  results = signal<TmdbResult[]>([]);
  searching = signal(false);
  catalogue = signal<Page<Film> | null>(null);
  catalogueQuery = '';
  private cataloguePage = 1;
  readonly cataloguePageSize = 20;

  ngOnInit() {
    this.loadFilms();
  }

  search() {
    const query = this.query.trim();
    if (!query) {
      return;
    }
    this.searching.set(true);
    this.filmService.searchTmdb(query, this.year).subscribe({
      next: (results) => {
        this.results.set(results);
        this.searching.set(false);
        if (results.length === 0) {
          this.toastr.info('No film found on TMDB.');
        }
      },
      error: (err: HttpErrorResponse) => {
        this.searching.set(false);
        this.showError(err);
      },
    });
  }

  importFilm(result: TmdbResult) {
    this.filmService.import({ tmdbId: result.tmdbId }).subscribe({
      next: (film) => {
        this.toastr.success(`"${film.title}" is in the catalogue.`, 'Film imported');
        this.setFilmId(result.tmdbId, film._id);
        this.loadFilms();
      },
      error: (err: HttpErrorResponse) => this.showError(err),
    });
  }

  deleteFilm(film: Film) {
    this.filmService.delete(film._id).subscribe({
      next: () => {
        this.toastr.success(`"${film.title}" was removed.`);
        this.setFilmId(film.tmdbId, null);
        this.loadFilms();
      },
      error: (err: HttpErrorResponse) => this.showError(err),
    });
  }

  searchCatalogue() {
    this.cataloguePage = 1;
    this.loadFilms();
  }

  onCataloguePage(event: PageEvent) {
    this.cataloguePage = event.pageIndex + 1;
    this.loadFilms();
  }

  private loadFilms() {
    this.filmService
      .list({
        q: this.catalogueQuery.trim(),
        sort: 'added',
        page: this.cataloguePage,
        pageSize: this.cataloguePageSize,
      })
      .subscribe((page) => this.catalogue.set(page));
  }

  /** Update the "In the catalogue" state of a TMDB result. */
  private setFilmId(tmdbId: number, filmId: string | null) {
    this.results.update((results) =>
      results.map((result) => (result.tmdbId === tmdbId ? { ...result, filmId } : result)),
    );
  }

  private showError(err: HttpErrorResponse) {
    this.toastr.error(err.error?.errorMessage ?? 'Oops, something went wrong.', 'Error');
  }
}
