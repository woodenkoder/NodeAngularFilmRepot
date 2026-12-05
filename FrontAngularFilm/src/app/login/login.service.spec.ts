import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { LoginService } from './login.service';
import { testProviders } from '../../testing/test-providers';

describe('LoginService', () => {
  let service: LoginService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(LoginService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('checks the login status on creation', () => {
    const states: boolean[] = [];
    service.loggedIn.subscribe((value) => states.push(value));

    httpMock.expectOne('/api/login').flush({ loggedIn: true });

    expect(states).toEqual([true]);
  });

  it('logs a user in and flags admins', () => {
    httpMock.expectOne('/api/login').flush({ loggedIn: false });
    const loggedIn: boolean[] = [];
    const adminIn: boolean[] = [];
    service.loggedIn.subscribe((value) => loggedIn.push(value));
    service.adminIn.subscribe((value) => adminIn.push(value));

    service.getUser({ username: 'alice', password: 'secret' });
    const req = httpMock.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();
    req.flush({ user: 'alice', role: 1 });

    expect(loggedIn).toEqual([true]);
    expect(adminIn).toEqual([true]);
  });

  it('emits false when the credentials are wrong', () => {
    httpMock.expectOne('/api/login').flush({ loggedIn: false });
    const loggedIn: boolean[] = [];
    service.loggedIn.subscribe((value) => loggedIn.push(value));

    service.getUser({ username: 'alice', password: 'wrong' });
    httpMock
      .expectOne('/api/login')
      .flush(
        { errorMessage: 'Invalid username or password.' },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(loggedIn).toEqual([false]);
  });

  it('logs the user out', () => {
    httpMock.expectOne('/api/login').flush({ loggedIn: true });
    const loggedIn: boolean[] = [];
    service.loggedIn.subscribe((value) => loggedIn.push(value));

    service.logout();
    httpMock.expectOne('/api/logout').flush({});

    expect(loggedIn).toEqual([false]);
  });
});
