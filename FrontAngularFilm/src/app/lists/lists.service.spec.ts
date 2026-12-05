import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ListsService } from './lists.service';
import { inception } from '../film/film.fixtures';
import { testProviders } from '../../testing/test-providers';

describe('ListsService', () => {
  let service: ListsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(ListsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads the lists and remembers the film ids', () => {
    service.load().subscribe();
    httpMock
      .expectOne('/api/me/lists')
      .flush({ watchlist: [inception], favorites: [], watched: [] });

    expect(service.contains('watchlist', inception._id)).toBeTrue();
    expect(service.contains('favorites', inception._id)).toBeFalse();
  });

  it('adds a film that is not in the list, and removes it otherwise', () => {
    service.toggle('favorites', inception._id).subscribe();
    const add = httpMock.expectOne(`/api/me/lists/favorites/${inception._id}`);
    expect(add.request.method).toBe('PUT');
    add.flush({ list: 'favorites', filmIds: [inception._id] });
    expect(service.contains('favorites', inception._id)).toBeTrue();

    service.toggle('favorites', inception._id).subscribe();
    const remove = httpMock.expectOne(`/api/me/lists/favorites/${inception._id}`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush({ list: 'favorites', filmIds: [] });
    expect(service.contains('favorites', inception._id)).toBeFalse();
  });
});
