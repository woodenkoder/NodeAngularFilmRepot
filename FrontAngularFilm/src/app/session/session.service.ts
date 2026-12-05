import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { LoginService } from '../login/login.service';

export interface Balance {
  balance: number;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private http = inject(HttpClient);
  private loginService = inject(LoginService);
  private toastr = inject(ToastrService);

  accountBalance = new Subject<Balance | null>();

  constructor() {
    this.loginService.loggedIn.subscribe(() => {
      this.accountBalance.next(null);
    });
  }

  getAccountBalance() {
    this.http.get<Balance>(`/api/balance`, { withCredentials: true }).subscribe({
      next: (balance) => {
        this.accountBalance.next(balance);
      },
      error: (errorResp: HttpErrorResponse) => {
        this.toastr.error(errorResp.error?.errorMessage ?? 'Oops, something went wrong.');
      },
    });
  }
}
