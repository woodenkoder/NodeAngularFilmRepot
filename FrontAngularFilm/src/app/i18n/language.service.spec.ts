import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { LanguageService } from './language.service';
import { testProviders } from '../../testing/test-providers';

describe('LanguageService', () => {
  let service: LanguageService;
  let translate: TranslateService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(LanguageService);
    translate = TestBed.inject(TranslateService);
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('uses the saved language first', async () => {
    localStorage.setItem('filmrepo.language', 'fr');
    await service.init();

    expect(service.current()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
  });

  it('uses the browser language when it is supported', async () => {
    spyOn(translate, 'getBrowserLang').and.returnValue('fr');
    await service.init();
    expect(service.current()).toBe('fr');
  });

  it('falls back to English for other browser languages', async () => {
    spyOn(translate, 'getBrowserLang').and.returnValue('de');
    await service.init();
    expect(service.current()).toBe('en');
  });

  it('remembers the language chosen by the user', async () => {
    await service.use('fr');

    expect(service.current()).toBe('fr');
    expect(localStorage.getItem('filmrepo.language')).toBe('fr');
  });
});
