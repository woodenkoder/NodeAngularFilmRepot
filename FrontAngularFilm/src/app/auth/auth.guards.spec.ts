import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { adminGuard, authGuard } from './auth.guards';
import { AuthService } from './auth.service';
import { testProviders } from '../../testing/test-providers';

describe('auth guards', () => {
  let auth: AuthService;
  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  const url = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    auth = TestBed.inject(AuthService);
  });

  it('sends anonymous users to the login page', () => {
    expect(url(run(authGuard))).toBe('/login');
    expect(url(run(adminGuard))).toBe('/login');
  });

  it('lets users in, but not on admin pages', () => {
    auth.user.set({ _id: '1', username: 'alice', role: 0 });

    expect(run(authGuard)).toBeTrue();
    expect(url(run(adminGuard))).toBe('/film');
  });

  it('lets admins in everywhere', () => {
    auth.user.set({ _id: '2', username: 'admin', role: 1 });

    expect(run(authGuard)).toBeTrue();
    expect(run(adminGuard)).toBeTrue();
  });
});
