import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Review, ReviewRequest } from './review.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private http = inject(HttpClient);

  list(filmId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`/api/films/${filmId}/reviews`);
  }

  /** Create or update the review of the current user. */
  save(filmId: string, review: ReviewRequest): Observable<Review> {
    return this.http.put<Review>(`/api/films/${filmId}/reviews/me`, review);
  }

  delete(filmId: string, reviewId: string): Observable<void> {
    return this.http.delete<void>(`/api/films/${filmId}/reviews/${reviewId}`);
  }
}
