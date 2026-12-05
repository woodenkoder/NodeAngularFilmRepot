import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { FilmComponent } from './film.component';
import { inception } from './film.fixtures';
import { testProviders } from '../../testing/test-providers';

describe('FilmComponent', () => {
  let fixture: ComponentFixture<FilmComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmComponent],
      providers: testProviders,
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FilmComponent);
    fixture.detectChanges();
  });

  it('shows a card for each film', () => {
    httpMock.expectOne('/api/films').flush([inception]);
    fixture.detectChanges();

    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('.film-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Inception');
    expect(cards[0].textContent).toContain('2010');
    expect(cards[0].getAttribute('href')).toBe(`/film/${inception._id}`);
  });

  it('explains when the catalogue is empty', () => {
    httpMock.expectOne('/api/films').flush([]);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('The catalogue is empty');
  });
});
