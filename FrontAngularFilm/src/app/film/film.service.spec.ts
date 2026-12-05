import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { FilmService } from './film.service';
import { inception } from './film.fixtures';
import { testProviders } from '../../testing/test-providers';

describe('FilmService', () => {
  let service: FilmService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(FilmService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('lists a page of films, leaving out the empty parameters', () => {
    const page = { items: [inception], total: 1, page: 2, pageSize: 10, totalPages: 1 };
    service
      .list({ q: 'inc', genre: '', year: undefined, sort: 'year', page: 2, pageSize: 10 })
      .subscribe((result) => expect(result).toEqual(page));
    const req = httpMock.expectOne((r) => r.url === '/api/films');
    expect(req.request.params.keys().sort()).toEqual(['page', 'pageSize', 'q', 'sort']);
    expect(req.request.params.get('q')).toBe('inc');
    expect(req.request.params.get('page')).toBe('2');
    req.flush(page);
  });

  it('lists the genres', () => {
    service.genres().subscribe((genres) => expect(genres).toEqual(['Action']));
    httpMock.expectOne('/api/genres').flush(['Action']);
  });

  it('searches TMDB with the query and the year', () => {
    service.searchTmdb('Inception', 2010).subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === '/api/tmdb/search' &&
        r.params.get('query') === 'Inception' &&
        r.params.get('year') === '2010',
    );
    req.flush([]);
  });

  it('imports a film by TMDB id', () => {
    service.import({ tmdbId: 27205 }).subscribe();
    const req = httpMock.expectOne('/api/films/import');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ tmdbId: 27205 });
    req.flush(inception);
  });

  it('deletes a film', () => {
    service.delete(inception._id).subscribe();
    const req = httpMock.expectOne(`/api/films/${inception._id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
