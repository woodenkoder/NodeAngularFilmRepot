import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { FilmService } from '../film/film.service';
import { AuthService } from '../auth/auth.service';
import { LIST_NAMES, ListName, ListsService } from '../lists/lists.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../i18n/language.service';
import { Film } from '../film/film.model';
import { FilmReviewsComponent } from '../reviews/film-reviews.component';

@Component({
  selector: 'app-film-detail',
  templateUrl: './film-detail.component.html',
  styleUrls: ['./film-detail.component.css'],
  imports: [RouterLink, DatePipe, DecimalPipe, FilmReviewsComponent, TranslatePipe],
})
export class FilmDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private filmService = inject(FilmService);
  private toastr = inject(ToastrService);
  readonly auth = inject(AuthService);
  readonly lists = inject(ListsService);

  private translate = inject(TranslateService);
  readonly language = inject(LanguageService);
  readonly listNames = LIST_NAMES;

  film = signal<Film | null>(null);
  notFound = signal(false);

  ngOnInit() {
    this.loadFilm();
    if (this.auth.token()) {
      this.lists.load().subscribe();
    }
  }

  /** Load the film, e.g. again after a review changed its average rating. */
  loadFilm() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.filmService.get(id).subscribe({
      next: (film) => this.film.set(film),
      error: () => this.notFound.set(true),
    });
  }

  toggle(list: ListName, film: Film) {
    this.lists.toggle(list, film._id).subscribe({
      error: (err: HttpErrorResponse) =>
        this.toastr.error(
          err.error?.errorMessage ?? this.translate.instant('detail.listError'),
          this.translate.instant('common.error'),
        ),
    });
  }
}
