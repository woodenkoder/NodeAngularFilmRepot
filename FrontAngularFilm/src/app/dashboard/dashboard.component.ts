import { Component, inject } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { Balance, SessionService } from '../session/session.service';
import { LoginService } from '../login/login.service';
import { MatSidenavContainer, MatSidenav, MatSidenavContent } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
import { MatNavList, MatListItem } from '@angular/material/list';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  imports: [
    MatSidenavContainer,
    MatSidenav,
    MatToolbar,
    MatNavList,
    MatListItem,
    RouterLink,
    MatSidenavContent,
    MatIconButton,
    MatIcon,
    RouterOutlet,
    AsyncPipe,
  ],
})
export class DashboardComponent {
  private breakpointObserver = inject(BreakpointObserver);
  private loginService = inject(LoginService);
  private sessionService = inject(SessionService);

  isHandset$: Observable<boolean> = this.breakpointObserver.observe(Breakpoints.Handset).pipe(
    map((result) => result.matches),
    shareReplay(),
  );
  loggedIn = false;
  adminIn = false;
  accountBalance: Balance | null = null;

  constructor() {
    this.loginService.loggedIn.subscribe((loggedIn) => {
      this.loggedIn = loggedIn;
    });
    this.loginService.adminIn.subscribe((adminIn) => {
      this.adminIn = adminIn;
    });
    this.sessionService.accountBalance.subscribe((balance) => {
      this.accountBalance = balance;
    });
  }

  doLogout() {
    this.loginService.logout();
  }

  getBalance() {
    this.sessionService.getAccountBalance();
  }
}
