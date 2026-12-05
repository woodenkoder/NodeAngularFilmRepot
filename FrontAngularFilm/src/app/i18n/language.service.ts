import { DOCUMENT, Injectable, computed, inject } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { TranslateLoader, TranslateService, TranslationObject } from '@ngx-translate/core';
import { Observable, firstValueFrom, from, map } from 'rxjs';

registerLocaleData(localeFr);

/** The languages of the interface. To add one, add its JSON file here and in LANGUAGES. */
const DICTIONARIES: Record<string, () => Promise<{ default: TranslationObject }>> = {
  en: () => import('./en.json'),
  fr: () => import('./fr.json'),
};

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';
const STORAGE_KEY = 'filmrepo.language';

/** Load the JSON dictionaries lazily: each language is a separate chunk. */
export class JsonTranslateLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<TranslationObject> {
    const load = DICTIONARIES[lang] ?? DICTIONARIES[DEFAULT_LANGUAGE];
    return from(load()).pipe(map((module) => module.default));
  }
}

function isLanguage(value: string | null | undefined): value is LanguageCode {
  return LANGUAGES.some((language) => language.code === value);
}

/**
 * Language of the interface: the saved choice, else the browser language, else English.
 * Keeps <html lang> in sync and gives the locale for the date and number pipes.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private translate = inject(TranslateService);
  private document = inject(DOCUMENT);

  readonly languages = LANGUAGES;
  /** Current language code, e.g. "fr". */
  readonly current = computed<LanguageCode>(() => {
    const lang = this.translate.currentLang();
    return isLanguage(lang) ? lang : DEFAULT_LANGUAGE;
  });

  /** Pick the initial language and load its dictionary. */
  init(): Promise<unknown> {
    return this.use(this.initialLanguage(), false);
  }

  /** Switch the language and remember the choice. */
  use(lang: LanguageCode, save = true): Promise<unknown> {
    if (save) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Storage unavailable: the choice lasts for this visit only.
      }
    }
    this.document.documentElement.lang = lang;
    return firstValueFrom(this.translate.use(lang));
  }

  private initialLanguage(): LanguageCode {
    let saved: string | null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (isLanguage(saved)) {
      return saved;
    }
    const browser = this.translate.getBrowserLang();
    return isLanguage(browser) ? browser : DEFAULT_LANGUAGE;
  }
}
