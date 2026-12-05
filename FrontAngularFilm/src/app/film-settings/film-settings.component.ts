import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { FilmService } from '../film/film.service';
import { Film, TmdbResult } from '../film/film.model';

@Component({
  selector: 'app-film-settings',
  templateUrl: './film-settings.component.html',
  styleUrls: ['./film-settings.component.css'],
  imports: [FormsModule, RouterLink],
})
export class FilmSettingsComponent implements OnInit {
  private filmService = inject(FilmService);
  private toastr = inject(ToastrService);

  query = '';
  year: number | null = null;
  results = signal<TmdbResult[]>([]);
  searching = signal(false);
  films = signal<Film[]>([]);

  ngOnInit() {
    this.loadFilms();
  }

  isImported(result: TmdbResult): boolean {
    return this.films().some((film) => film.tmdbId === result.tmdbId);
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
        this.loadFilms();
      },
      error: (err: HttpErrorResponse) => this.showError(err),
    });
  }

  deleteFilm(film: Film) {
    this.filmService.delete(film._id).subscribe({
      next: () => {
        this.toastr.success(`"${film.title}" was removed.`);
        this.loadFilms();
      },
      error: (err: HttpErrorResponse) => this.showError(err),
    });
  }

  private loadFilms() {
    this.filmService.list().subscribe((films) => this.films.set(films));
  }

  private showError(err: HttpErrorResponse) {
    this.toastr.error(err.error?.errorMessage ?? 'Oops, something went wrong.', 'Error');
  }
}
