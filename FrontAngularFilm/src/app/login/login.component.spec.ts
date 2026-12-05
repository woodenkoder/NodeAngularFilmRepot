import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { LoginComponent } from './login.component';
import { testProviders } from '../../testing/test-providers';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: testProviders,
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('logs in and goes to the films', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');
    fixture.componentInstance.login = { username: 'alice', password: 'password' };

    fixture.componentInstance.submit();
    httpMock
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt', user: { _id: '1', username: 'alice', role: 0 } });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/film');
  });

  it('stays on the page when the credentials are wrong', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');

    fixture.componentInstance.submit();
    httpMock
      .expectOne('/api/auth/login')
      .flush({ errorMessage: 'Invalid' }, { status: 401, statusText: 'Unauthorized' });

    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(fixture.componentInstance.submitting()).toBeFalse();
  });
});
