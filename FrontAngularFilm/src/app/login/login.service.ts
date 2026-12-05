import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { Login } from './login.interface';

interface LoginResponse {
  user: string;
  role: number;
}

interface LoginStatus {
  loggedIn: boolean;
}

@Injectable({ providedIn: 'root' })
export class LoginService {
  private http = inject(HttpClient);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  loggedIn = new Subject<boolean>();
  adminIn = new Subject<boolean>();

  constructor() {
    this.getLogin();
  }

  getUser(data: Login) {
    this.http.post<LoginResponse>(`/api/login`, data, { withCredentials: true }).subscribe({
      next: (res) => {
        if (res.role === 1) {
          this.adminIn.next(true);
        }
        this.loggedIn.next(true);
        this.toastr.success('You have been logged with success.', 'Success');
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.loggedIn.next(false);
        console.log('Error occured:', err);
        this.toastr.error('Your username or password is incorrect', 'Error occured');
      },
    });
  }

  getLogin() {
    this.http.get<LoginStatus>(`/api/login`, { withCredentials: true }).subscribe({
      next: (res) => {
        this.loggedIn.next(res.loggedIn);
      },
      error: () => {
        this.toastr.error('Oops, something went wrong getting the logged in status');
      },
    });
  }

  logout() {
    this.http.post(`/api/logout`, {}, { withCredentials: true }).subscribe(() => {
      this.loggedIn.next(false);
      this.adminIn.next(false);
    });
  }
}
