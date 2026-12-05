import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { provideRouter, Router, convertToParamMap } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { FilmComponent, paramsFromQuery, queryFromParams } from './film.component';
import { inception, pageOf } from './film.fixtures';
import { testProviders } from '../../testing/test-providers';

describe('FilmComponent', () => {
  let harness: RouterTestingHarness;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [...testProviders, provideRouter([{ path: 'film', component: FilmComponent }])],
    });
    httpMock = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => httpMock.verify());

  function expectFilms(): TestRequest {
    return httpMock.expectOne((r) => r.url === '/api/films');
  }

  async function open(url: string) {
    await harness.navigateByUrl(url, FilmComponent);
    httpMock.expectOne('/api/genres').flush(['Action', 'Drama']);
  }

  function element(): HTMLElement {
    return harness.routeNativeElement as HTMLElement;
  }

  it('shows a card for each film and the number of results', async () => {
    await open('/film');
    expectFilms().flush(pageOf([inception]));
    harness.detectChanges();

    const cards = element().querySelectorAll('.film-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Inception');
    expect(cards[0].textContent).toContain('2010');
    expect(cards[0].getAttribute('href')).toBe(`/film/${inception._id}`);
    expect(element().querySelector('.result-count')?.textContent).toContain('1 film');
  });

  it('explains when the catalogue is empty', async () => {
    await open('/film');
    expectFilms().flush(pageOf([]));
    harness.detectChanges();

    expect(element().textContent).toContain('The catalogue is empty');
  });

  it('reads the filters from the URL', async () => {
    await open('/film?q=inc&genre=Action&year=2010&minRating=4&sort=rating&page=2');
    const req = expectFilms();

    expect(req.request.params.get('q')).toBe('inc');
    expect(req.request.params.get('genre')).toBe('Action');
    expect(req.request.params.get('year')).toBe('2010');
    expect(req.request.params.get('minRating')).toBe('4');
    expect(req.request.params.get('sort')).toBe('rating');
    expect(req.request.params.get('page')).toBe('2');
    req.flush(pageOf([]));
    harness.detectChanges();

    expect(element().textContent).toContain('No film matches these filters.');
  });

  it('puts a new filter in the URL and goes back to the first page', async () => {
    await open('/film?page=3');
    expectFilms().flush(pageOf([inception]));
    harness.detectChanges();

    harness.routeDebugElement!.componentInstance.update({ genre: 'Drama' });
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/film?genre=Drama');
    const req = expectFilms();
    expect(req.request.params.get('genre')).toBe('Drama');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(pageOf([]));
  });

  it('waits for the user to stop typing before searching', fakeAsync(() => {
    harness.navigateByUrl('/film');
    tick();
    httpMock.expectOne('/api/genres').flush([]);
    expectFilms().flush(pageOf([inception]));
    const component = harness.routeDebugElement!.componentInstance as FilmComponent;

    component.onSearch('In');
    tick(100);
    component.onSearch('Inc');
    tick(300);

    expect(TestBed.inject(Router).url).toBe('/film?q=Inc');
    expectFilms().flush(pageOf([inception]));
  }));
});

describe('film query parameters', () => {
  it('ignores invalid values', () => {
    expect(
      queryFromParams(convertToParamMap({ sort: 'popular', page: '-1', year: 'abc' })),
    ).toEqual({
      q: undefined,
      genre: undefined,
      year: undefined,
      minRating: undefined,
      sort: 'title',
      page: 1,
      pageSize: 24,
    });
  });

  it('leaves out the empty and default values', () => {
    expect(
      paramsFromQuery({ q: '', genre: 'Drama', sort: 'title', page: 1, pageSize: 48 }),
    ).toEqual({ genre: 'Drama', pageSize: 48 });
  });
});
