import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ReviewService } from './review.service';
import { testProviders } from '../../testing/test-providers';

describe('ReviewService', () => {
  let service: ReviewService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(ReviewService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('lists the reviews of a film', () => {
    service.list('f1').subscribe();
    httpMock.expectOne('/api/films/f1/reviews').flush([]);
  });

  it('saves the review of the current user with PUT', () => {
    service.save('f1', { rating: 4, comment: 'Nice' }).subscribe();
    const req = httpMock.expectOne('/api/films/f1/reviews/me');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ rating: 4, comment: 'Nice' });
    req.flush({});
  });

  it('deletes a review', () => {
    service.delete('f1', 'r1').subscribe();
    const req = httpMock.expectOne('/api/films/f1/reviews/r1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
