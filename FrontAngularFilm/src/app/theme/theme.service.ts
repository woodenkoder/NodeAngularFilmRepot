import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'filmrepo.theme';

/**
 * Light / dark theme. Without a saved choice, the theme follows the system preference.
 * The theme is applied with a class on <html> (Angular Material) and data-bs-theme (Bootstrap).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private document = inject(DOCUMENT);
  private media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');

  private readonly saved = signal<Theme | null>(this.read());
  private readonly systemDark = signal(this.media?.matches ?? false);

  /** The theme in use. */
  readonly theme = computed<Theme>(() => this.saved() ?? (this.systemDark() ? 'dark' : 'light'));

  constructor() {
    this.media?.addEventListener?.('change', (event) => {
      this.systemDark.set(event.matches);
      this.apply();
    });
    this.apply();
  }

  toggle() {
    this.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme) {
    this.saved.set(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable (private mode): the choice lasts for this visit only.
    }
    this.apply();
  }

  private apply() {
    const root = this.document.documentElement;
    const theme = this.theme();
    root.classList.toggle('theme-dark', theme === 'dark');
    root.classList.toggle('theme-light', theme === 'light');
    root.setAttribute('data-bs-theme', theme);
  }

  private read(): Theme | null {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }
}
