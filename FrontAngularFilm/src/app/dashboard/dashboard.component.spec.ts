import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { DashboardComponent } from './dashboard.component';
import { testProviders } from '../../testing/test-providers';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let httpMock: HttpTestingController;

  const links = () =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('a')).map((a) =>
      a.textContent?.trim(),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: testProviders,
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('shows the register and login links when logged out', () => {
    httpMock.expectOne('/api/login').flush({ loggedIn: false });
    fixture.detectChanges();

    expect(links()).toContain('Register');
    expect(links()).toContain('Login');
    expect(links()).not.toContain('Dashboard');
  });

  it('shows the dashboard link and the logout button when logged in', () => {
    httpMock.expectOne('/api/login').flush({ loggedIn: true });
    fixture.detectChanges();

    expect(links()).toContain('Dashboard');
    expect(links()).not.toContain('Login');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Log Out');
  });
});
