import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { AuthService } from '../auth/auth.service';
import { ThemeService } from '../theme/theme.service';
import { LanguageService } from '../i18n/language.service';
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

  it('toggles the theme from the toolbar', () => {
    localStorage.setItem('filmrepo.theme', 'light');
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector(
      '.theme-toggle',
    ) as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Switch to dark mode');

    button.click();
    fixture.detectChanges();

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
    expect(button.getAttribute('aria-label')).toBe('Switch to light mode');
    localStorage.clear();
    document.documentElement.classList.remove('theme-dark', 'theme-light');
  });

  it('switches the language from the toolbar', () => {
    fixture.detectChanges();
    const language = TestBed.inject(LanguageService);
    const use = spyOn(language, 'use').and.resolveTo();
    const select = (fixture.nativeElement as HTMLElement).querySelector(
      '#language',
    ) as HTMLSelectElement;

    expect(Array.from(select.options).map((option) => option.value)).toEqual(['en', 'fr']);
    select.value = 'fr';
    select.dispatchEvent(new Event('change'));

    expect(use).toHaveBeenCalledWith('fr');
  });
});
