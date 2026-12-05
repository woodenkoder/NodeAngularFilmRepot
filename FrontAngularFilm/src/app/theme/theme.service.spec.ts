import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const root = document.documentElement;

  afterEach(() => {
    localStorage.clear();
    root.classList.remove('theme-dark', 'theme-light');
    root.removeAttribute('data-bs-theme');
  });

  it('uses the saved theme and applies it to <html>', () => {
    localStorage.setItem('filmrepo.theme', 'dark');
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('dark');
    expect(root.classList).toContain('theme-dark');
    expect(root.getAttribute('data-bs-theme')).toBe('dark');
  });

  it('follows the system preference without a saved theme', () => {
    const service = TestBed.inject(ThemeService);
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    expect(service.theme()).toBe(systemDark ? 'dark' : 'light');
  });

  it('toggles and remembers the theme', () => {
    localStorage.setItem('filmrepo.theme', 'light');
    const service = TestBed.inject(ThemeService);

    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem('filmrepo.theme')).toBe('dark');
    expect(root.classList).toContain('theme-dark');
    expect(root.classList).not.toContain('theme-light');
  });
});
