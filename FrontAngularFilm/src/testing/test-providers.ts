import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { MatPaginatorIntl } from '@angular/material/paginator';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { TranslatedPaginatorIntl } from '../app/i18n/paginator-intl';
import en from '../app/i18n/en.json';

/** Give the English dictionary synchronously, so that tests can check the English texts. */
class EnglishLoader implements TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(en);
  }
}

/** Providers shared by the unit tests: mocked HTTP backend, empty router, toastr and English texts. */
export const testProviders: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
  provideToastr(),
  provideTranslateService({
    lang: 'en',
    fallbackLang: 'en',
    loader: provideTranslateLoader(EnglishLoader),
  }),
  { provide: MatPaginatorIntl, useClass: TranslatedPaginatorIntl },
];
