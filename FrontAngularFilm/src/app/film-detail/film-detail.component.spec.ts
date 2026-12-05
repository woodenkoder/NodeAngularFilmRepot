import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { FilmDetailComponent } from './film-detail.component';
import { inception } from '../film/film.fixtures';
import { testProviders } from '../../testing/test-providers';

describe('FilmDetailComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmDetailComponent],
      providers: [
        ...testProviders,
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: inception._id }) } },
        },
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('shows the synopsis, genres, director and cast', () => {
    const fixture = TestBed.createComponent(FilmDetailComponent);
    fixture.detectChanges();
    httpMock.expectOne(`/api/films/${inception._id}`).flush(inception);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Inception');
    expect(text).toContain('Cobb, a skilled thief');
    expect(text).toContain('Science Fiction');
    expect(text).toContain('Christopher Nolan');
    expect(text).toContain('Leonardo DiCaprio');
    expect(text).toContain('148 min');
    expect(text).toContain('Not rated yet');
    httpMock.expectOne(`/api/films/${inception._id}/reviews`).flush([]);
  });

  it('shows the average user rating and reloads it when a review changes', () => {
    const fixture = TestBed.createComponent(FilmDetailComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`/api/films/${inception._id}`)
      .flush({ ...inception, ratingAverage: 4.5, ratingCount: 2 });
    fixture.detectChanges();
    httpMock.expectOne(`/api/films/${inception._id}/reviews`).flush([]);

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.user-rating')?.textContent).toContain('4.5/5');
    expect(element.querySelector('.user-rating')?.textContent).toContain('from 2 ratings');

    fixture.componentInstance.loadFilm();
    httpMock
      .expectOne(`/api/films/${inception._id}`)
      .flush({ ...inception, ratingAverage: 3, ratingCount: 3 });
    fixture.detectChanges();
    expect(element.querySelector('.user-rating')?.textContent).toContain('3.0/5');
  });

  it('lets a logged-in user add the film to a list', () => {
    localStorage.setItem('filmrepo.token', 'jwt');
    const fixture = TestBed.createComponent(FilmDetailComponent);
    fixture.detectChanges();
    httpMock.expectOne(`/api/films/${inception._id}`).flush(inception);
    httpMock.expectOne('/api/me/lists').flush({ watchlist: [], favorites: [], watched: [] });
    fixture.detectChanges();

    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('.list-buttons button');
    expect(buttons.length).toBe(3);
    (buttons[1] as HTMLButtonElement).click();
    httpMock
      .expectOne(`/api/me/lists/favorites/${inception._id}`)
      .flush({ list: 'favorites', filmIds: [inception._id] });
    fixture.detectChanges();

    expect(buttons[1].textContent).toContain('♥ Favorite');
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
    localStorage.clear();
  });

  it('hides the list buttons from anonymous users', () => {
    const fixture = TestBed.createComponent(FilmDetailComponent);
    fixture.detectChanges();
    httpMock.expectOne(`/api/films/${inception._id}`).flush(inception);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('.list-buttons')).toBeNull();
  });

  it('shows a message when the film does not exist', () => {
    const fixture = TestBed.createComponent(FilmDetailComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`/api/films/${inception._id}`)
      .flush({ errorMessage: 'Film not found.' }, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('does not exist');
  });
});
