import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { RegisterComponent } from './register.component';
import { testProviders } from '../../testing/test-providers';

describe('RegisterComponent', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: testProviders,
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('registers the user and goes to the films', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');
    const request = {
      username: 'alice',
      password: 'password',
      name: 'Liddell',
      firstname: 'Alice',
      email: 'alice@example.com',
    };
    fixture.componentInstance.register = request;

    fixture.componentInstance.submit();
    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.body).toEqual(request);
    req.flush({ token: 'jwt', user: { _id: '1', username: 'alice', role: 0 } });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/film');
  });

  it('stays on the page when the username is taken', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');

    fixture.componentInstance.submit();
    httpMock
      .expectOne('/api/auth/register')
      .flush({ errorMessage: 'Username already taken.' }, { status: 409, statusText: 'Conflict' });

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
