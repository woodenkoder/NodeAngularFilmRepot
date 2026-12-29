import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { FilmSettingsComponent } from './film-settings.component';
import { inception, pageOf } from '../film/film.fixtures';
import { TmdbResult } from '../film/film.model';
import { testProviders } from '../../testing/test-providers';

describe('FilmSettingsComponent', () => {
  let fixture: ComponentFixture<FilmSettingsComponent>;
  let component: FilmSettingsComponent;
  let httpMock: HttpTestingController;

  const result: TmdbResult = {
    tmdbId: 27205,
    title: 'Inception',
    releaseDate: '2010-07-15',
    filmId: null,
  };
  const expectCatalogue = () => httpMock.expectOne((r) => r.url === '/api/films');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmSettingsComponent],
      providers: testProviders,
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FilmSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expectCatalogue().flush(pageOf([]));
  });

  afterEach(() => httpMock.verify());

  it('searches TMDB and imports a result', () => {
    component.query = 'Inception';
    component.search();
    httpMock.expectOne((r) => r.url === '/api/tmdb/search').flush([result]);
    fixture.detectChanges();

    const importButton = (fixture.nativeElement as HTMLElement).querySelector(
      '.results button',
    ) as HTMLButtonElement;
    expect(importButton.textContent).toContain('Import');
    importButton.click();

    const req = httpMock.expectOne('/api/films/import');
    expect(req.request.body).toEqual({ tmdbId: 27205 });
    req.flush(inception);
    expectCatalogue().flush(pageOf([inception]));
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.results .badge')?.getAttribute('href')).toBe(
      `/film/${inception._id}`,
    );
    expect(element.textContent).toContain('Catalogue (1)');
  });

  it('marks the results that are already in the catalogue', () => {
    component.query = 'Inception';
    component.search();
    httpMock
      .expectOne((r) => r.url === '/api/tmdb/search')
      .flush([{ ...result, filmId: inception._id }]);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.results button')).toBeNull();
    expect(element.querySelector('.results .badge')?.textContent).toContain('In the catalogue');
  });

  it('searches the catalogue from the first page, newest first', () => {
    component.catalogueQuery = ' inc ';
    component.searchCatalogue();

    const req = expectCatalogue();
    expect(req.request.params.get('q')).toBe('inc');
    expect(req.request.params.get('sort')).toBe('added');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(pageOf([inception]));
  });

  it('deletes a film only after confirmation', () => {
    const confirm = spyOn(window, 'confirm').and.returnValue(true);
    component.deleteFilm(inception);

    expect(confirm).toHaveBeenCalledWith(
      'Remove "Inception" and all its reviews? This cannot be undone.',
    );
    const req = httpMock.expectOne(`/api/films/${inception._id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    expectCatalogue().flush(pageOf([]));
  });

  it('sends no request when deleting a film is cancelled', () => {
    const confirm = spyOn(window, 'confirm').and.returnValue(false);
    component.deleteFilm(inception);
    expect(confirm).toHaveBeenCalled();
    httpMock.expectNone(`/api/films/${inception._id}`);
  });

  it('does not search with an empty title', () => {
    component.query = '   ';
    component.search();
    httpMock.expectNone((r) => r.url === '/api/tmdb/search');
  });
});
