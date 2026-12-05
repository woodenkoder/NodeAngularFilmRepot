import { EnvironmentProviders, Provider, inject, provideAppInitializer } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { DEFAULT_LANGUAGE, JsonTranslateLoader, LanguageService } from './language.service';
import { TranslatedPaginatorIntl } from './paginator-intl';

/** Providers of the translated interface. The first dictionary loads before the app starts. */
export function provideI18n(): (Provider | EnvironmentProviders)[] {
  return [
    provideTranslateService({
      fallbackLang: DEFAULT_LANGUAGE,
      loader: provideTranslateLoader(JsonTranslateLoader),
    }),
    { provide: MatPaginatorIntl, useClass: TranslatedPaginatorIntl },
    provideAppInitializer(() => inject(LanguageService).init()),
  ];
}
