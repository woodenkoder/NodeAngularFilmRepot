import { TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { User } from './auth.model';
import { testProviders } from '../../testing/test-providers';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const alice: User = { _id: '1', username: 'alice', role: 0 };
  const admin: User = { _id: '2', username: 'admin', role: 1 };

  function setUp() {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('stores the token and the user after login', () => {
    setUp();
    service.login({ username: 'alice', password: 'password' }).subscribe();
    httpMock.expectOne('/api/auth/login').flush({ token: 'jwt-token', user: alice });

    expect(service.token()).toBe('jwt-token');
    expect(localStorage.getItem('filmrepo.token')).toBe('jwt-token');
    expect(service.loggedIn()).toBeTrue();
    expect(service.isAdmin()).toBeFalse();
  });

  it('logs the user in after registration', () => {
    setUp();
    service
      .register({ username: 'admin', password: 'password', name: '', firstname: '', email: '' })
      .subscribe();
    httpMock.expectOne('/api/auth/register').flush({ token: 'jwt-token', user: admin });

    expect(service.isAdmin()).toBeTrue();
  });

  it('clears everything on logout', () => {
    setUp();
    service.login({ username: 'alice', password: 'password' }).subscribe();
    httpMock.expectOne('/api/auth/login').flush({ token: 'jwt-token', user: alice });

    service.logout();

    expect(service.token()).toBeNull();
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('filmrepo.token')).toBeNull();
  });

  it('restores the user from a saved token', fakeAsync(() => {
    localStorage.setItem('filmrepo.token', 'saved-token');
    setUp();

    service.restoreSession();
    httpMock.expectOne('/api/auth/me').flush(alice);
    flushMicrotasks();

    expect(service.user()).toEqual(alice);
  }));

  it('forgets an expired token', fakeAsync(() => {
    localStorage.setItem('filmrepo.token', 'expired-token');
    setUp();

    service.restoreSession();
    httpMock
      .expectOne('/api/auth/me')
      .flush(
        { errorMessage: 'You must be logged in.' },
        { status: 401, statusText: 'Unauthorized' },
      );
    flushMicrotasks();

    expect(service.token()).toBeNull();
  }));

  it('does not call the API without a saved token', () => {
    setUp();
    service.restoreSession();
    httpMock.expectNone('/api/auth/me');
  });
});
