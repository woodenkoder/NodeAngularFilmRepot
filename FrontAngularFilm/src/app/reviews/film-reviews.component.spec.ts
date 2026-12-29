import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { FilmReviewsComponent } from './film-reviews.component';
import { AuthService } from '../auth/auth.service';
import { User } from '../auth/auth.model';
import { Review } from './review.model';
import { testProviders } from '../../testing/test-providers';

describe('FilmReviewsComponent', () => {
  let httpMock: HttpTestingController;

  const alice: User = { _id: 'u1', username: 'alice', role: 0 };
  const bobReview: Review = {
    _id: 'r2',
    film: 'f1',
    user: { _id: 'u2', username: 'bob' },
    rating: 5,
    comment: 'A masterpiece.',
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
  };
  const aliceReview: Review = {
    ...bobReview,
    _id: 'r1',
    user: { _id: 'u1', username: 'alice' },
    rating: 3,
    comment: 'Too long.',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmReviewsComponent],
      providers: testProviders,
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  function logIn(user: User) {
    TestBed.inject(AuthService)
      .login({ username: user.username, password: 'password' })
      .subscribe();
    httpMock.expectOne('/api/auth/login').flush({ token: 'jwt', user });
  }

  function create(reviews: Review[]) {
    const fixture = TestBed.createComponent(FilmReviewsComponent);
    fixture.componentRef.setInput('filmId', 'f1');
    fixture.detectChanges();
    httpMock.expectOne('/api/films/f1/reviews').flush(reviews);
    fixture.detectChanges();
    return fixture;
  }

  it('lists the reviews and invites anonymous users to log in', () => {
    const fixture = create([bobReview]);
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('bob');
    expect(element.textContent).toContain('A masterpiece.');
    expect(element.querySelector('.stars')?.getAttribute('aria-label')).toBe('5 out of 5 stars');
    expect(element.textContent).toContain('Log in to rate this film');
    expect(element.querySelector('form')).toBeNull();
  });

  it('shows a message without reviews', () => {
    const fixture = create([]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No review yet.');
  });

  it('lets a logged-in user publish a review', async () => {
    logIn(alice);
    const fixture = create([bobReview]);
    await fixture.whenStable();
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.changed.subscribe(changed);
    const element = fixture.nativeElement as HTMLElement;

    const submit = element.querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(submit.disabled).toBeTrue();

    element.querySelector<HTMLInputElement>('#star-4')!.click();
    const textarea = element.querySelector<HTMLTextAreaElement>('textarea')!;
    textarea.value = ' Clever. ';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    submit.click();

    const req = httpMock.expectOne('/api/films/f1/reviews/me');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ rating: 4, comment: 'Clever.' });
    req.flush({ ...aliceReview, rating: 4, comment: 'Clever.' });
    httpMock.expectOne('/api/films/f1/reviews').flush([]);
    expect(changed).toHaveBeenCalled();
  });

  it('prefills the form with the review of the user and lets them delete it', () => {
    logIn(alice);
    const fixture = create([bobReview, aliceReview]);
    const element = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.rating).toBe(3);
    expect(element.querySelector('button[type=submit]')?.textContent).toContain('Update my review');
    const deleteButtons = element.querySelectorAll<HTMLButtonElement>('.review .btn-link');
    expect(deleteButtons.length).toBe(1);

    const confirm = spyOn(window, 'confirm').and.returnValue(true);
    deleteButtons[0].click();
    expect(confirm).toHaveBeenCalledWith('Delete this review? This cannot be undone.');
    const req = httpMock.expectOne('/api/films/f1/reviews/r1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    httpMock.expectOne('/api/films/f1/reviews').flush([bobReview]);
  });

  it('sends no request when deleting a review is cancelled', () => {
    logIn(alice);
    const fixture = create([aliceReview]);
    const confirm = spyOn(window, 'confirm').and.returnValue(false);

    fixture.componentInstance.remove(aliceReview);

    expect(confirm).toHaveBeenCalled();
    httpMock.expectNone('/api/films/f1/reviews/r1');
  });

  it('lets an admin delete any review', () => {
    logIn({ _id: 'u9', username: 'admin', role: 1 });
    const fixture = create([bobReview, aliceReview]);

    expect(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.review .btn-link').length,
    ).toBe(2);
  });
});
