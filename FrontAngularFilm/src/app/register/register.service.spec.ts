import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { RegisterService } from './register.service';
import { Register } from './register.interface';
import { testProviders } from '../../testing/test-providers';

describe('RegisterService', () => {
  let service: RegisterService;
  let httpMock: HttpTestingController;

  const user: Register = {
    id_user: null,
    username: 'alice',
    password: 'secret',
    role: null,
    firstname: 'Alice',
    name: 'Liddell',
    email: 'alice@example.com',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(RegisterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('posts the new user and goes back to the home page', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');

    service.createUser(user);
    const req = httpMock.expectOne('/api/registers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(user);
    req.flush({ username: 'alice' }, { status: 201, statusText: 'Created' });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('stays on the page when the username is taken', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');

    service.createUser(user);
    httpMock
      .expectOne('/api/registers')
      .flush(
        { errorMessage: 'Username already taken.' },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
