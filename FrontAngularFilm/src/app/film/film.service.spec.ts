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

  it('lists the films', () => {
    service.list().subscribe((films) => expect(films).toEqual([inception]));
    httpMock.expectOne('/api/films').flush([inception]);
  });

  it('searches TMDB with the query and the year', () => {
    service.searchTmdb('Inception', 2010).subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === '/api/tmdb/search' &&
        r.params.get('query') === 'Inception' &&
        r.params.get('year') === '2010',
    );
    expect(req.request.withCredentials).toBeTrue();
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
