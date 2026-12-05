import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { UserDashboardComponent } from './user-dashboard.component';
import { inception } from '../film/film.fixtures';
import { testProviders } from '../../testing/test-providers';

describe('UserDashboardComponent', () => {
  it('shows the three lists', async () => {
    await TestBed.configureTestingModule({
      imports: [UserDashboardComponent],
      providers: testProviders,
    }).compileComponents();
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(UserDashboardComponent);
    fixture.detectChanges();

    httpMock
      .expectOne('/api/me/lists')
      .flush({ watchlist: [inception], favorites: [], watched: [] });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Watchlist (1)');
    expect(text).toContain('Inception');
    expect(text).toContain('Favorites (0)');
    expect(text).toContain('Already watched (0)');
  });
});
