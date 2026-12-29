import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { routes } from '../app.routes';
import fr from '../i18n/fr.json';
import { testProviders } from '../../testing/test-providers';
import { NotFoundComponent } from './not-found.component';

describe('NotFoundComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...testProviders, provideRouter(routes)],
    }).compileComponents();
  });

  it('shows a helpful page and film link for an unknown URL', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/this-does-not-exist', NotFoundComponent);
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent?.trim()).toBe('Page not found');
    expect(page.querySelector('a')?.textContent?.trim()).toBe('Back to films');
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/film');
    expect(TestBed.inject(Router).url).toBe('/this-does-not-exist');
  });

  it('renders the French translations when the language changes', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/this-does-not-exist', NotFoundComponent);
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('fr', fr);
    await firstValueFrom(translate.use('fr'));
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent?.trim()).toBe('Page introuvable');
    expect(page.querySelector('p')?.textContent?.trim()).toBe(
      'La page que vous recherchez n’existe pas.',
    );
    expect(page.querySelector('a')?.textContent?.trim()).toBe('Retour aux films');
  });
});
