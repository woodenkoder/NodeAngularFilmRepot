import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../auth/auth.service';
import { ReviewService } from './review.service';
import { Review } from './review.model';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../i18n/language.service';

@Component({
  selector: 'app-film-reviews',
  templateUrl: './film-reviews.component.html',
  styleUrls: ['./film-reviews.component.css'],
  imports: [DatePipe, FormsModule, TranslatePipe],
})
export class FilmReviewsComponent implements OnInit {
  private reviewService = inject(ReviewService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);
  readonly auth = inject(AuthService);
  readonly language = inject(LanguageService);

  /** Id of the film whose reviews are shown. */
  readonly filmId = input.required<string>();
  /** Emitted after the current user saved or deleted a review. */
  readonly changed = output<void>();

  readonly stars = [1, 2, 3, 4, 5];
  readonly reviews = signal<Review[]>([]);
  readonly myReview = computed(() =>
    this.reviews().find((review) => review.user._id === this.auth.user()?._id),
  );

  rating = 0;
  comment = '';
  saving = signal(false);

  ngOnInit() {
    this.load();
  }

  load() {
    this.reviewService.list(this.filmId()).subscribe((reviews) => {
      this.reviews.set(reviews);
      const mine = this.myReview();
      this.rating = mine?.rating ?? 0;
      this.comment = mine?.comment ?? '';
    });
  }

  save() {
    if (!this.rating) {
      return;
    }
    this.saving.set(true);
    this.reviewService
      .save(this.filmId(), { rating: this.rating, comment: this.comment.trim() })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.toastr.success(this.translate.instant('reviews.saved'));
          this.load();
          this.changed.emit();
        },
        error: (err: HttpErrorResponse) => this.fail(err),
      });
  }

  remove(review: Review) {
    if (!window.confirm(this.translate.instant('reviews.confirmDelete'))) {
      return;
    }
    this.reviewService.delete(this.filmId(), review._id).subscribe({
      next: () => {
        this.toastr.success(this.translate.instant('reviews.deleted'));
        this.load();
        this.changed.emit();
      },
      error: (err: HttpErrorResponse) => this.fail(err),
    });
  }

  canDelete(review: Review) {
    return review.user._id === this.auth.user()?._id || this.auth.isAdmin();
  }

  private fail(err: HttpErrorResponse) {
    this.saving.set(false);
    this.toastr.error(
      err.error?.errorMessage ?? this.translate.instant('common.unexpectedError'),
      this.translate.instant('common.error'),
    );
  }
}
