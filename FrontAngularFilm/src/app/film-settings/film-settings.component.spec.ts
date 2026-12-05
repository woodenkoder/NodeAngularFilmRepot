import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { FilmSettingsComponent } from './film-settings.component';
import { inception } from '../film/film.fixtures';
import { TmdbResult } from '../film/film.model';
import { testProviders } from '../../testing/test-providers';

describe('FilmSettingsComponent', () => {
  let fixture: ComponentFixture<FilmSettingsComponent>;
  let component: FilmSettingsComponent;
  let httpMock: HttpTestingController;

  const result: TmdbResult = { tmdbId: 27205, title: 'Inception', releaseDate: '2010-07-15' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmSettingsComponent],
      providers: testProviders,
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FilmSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/films').flush([]);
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
    httpMock.expectOne('/api/films').flush([inception]);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('In the catalogue');
  });

  it('does not search with an empty title', () => {
    component.query = '   ';
    component.search();
    httpMock.expectNone((r) => r.url === '/api/tmdb/search');
  });
});
