import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { AuthService } from '../auth/auth.service';
import { testProviders } from '../../testing/test-providers';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let auth: AuthService;

  const links = () =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('mat-nav-list a')).map((a) =>
      a.textContent?.trim(),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: testProviders,
    }).compileComponents();
    auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(DashboardComponent);
  });

  it('shows the register and login links when logged out', () => {
    fixture.detectChanges();

    expect(links()).toEqual(['Films', 'Register', 'Login']);
  });

  it('shows the user links and the username when logged in', () => {
    auth.user.set({ _id: '1', username: 'alice', role: 0 });
    fixture.detectChanges();

    expect(links()).toEqual(['Films', 'My lists']);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('alice');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Log out');
  });

  it('shows the admin links to admins', () => {
    auth.user.set({ _id: '2', username: 'admin', role: 1 });
    fixture.detectChanges();

    expect(links()).toEqual(['Films', 'My lists', 'Film settings', 'User settings']);
  });

  it('logs out', () => {
    auth.user.set({ _id: '1', username: 'alice', role: 0 });
    fixture.detectChanges();

    fixture.componentInstance.logout();
    fixture.detectChanges();

    expect(auth.loggedIn()).toBeFalse();
    expect(links()).toContain('Login');
  });
});
