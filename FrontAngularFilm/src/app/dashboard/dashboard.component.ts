import { Component, inject } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { MatSidenavContainer, MatSidenav, MatSidenavContent } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
import { MatNavList, MatListItem } from '@angular/material/list';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { AsyncPipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../auth/auth.service';
import { ListsService } from '../lists/lists.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../theme/theme.service';
import { LanguageService } from '../i18n/language.service';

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
    RouterLinkActive,
    MatSidenavContent,
    MatIconButton,
    MatIcon,
    RouterOutlet,
    AsyncPipe,
    TranslatePipe,
  ],
})
export class DashboardComponent {
  private breakpointObserver = inject(BreakpointObserver);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private lists = inject(ListsService);
  private translate = inject(TranslateService);
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly language = inject(LanguageService);

  isHandset$: Observable<boolean> = this.breakpointObserver.observe(Breakpoints.Handset).pipe(
    map((result) => result.matches),
    shareReplay(),
  );

  logout() {
    this.auth.logout();
    this.lists.clear();
    this.toastr.info(this.translate.instant('nav.loggedOut'));
    this.router.navigateByUrl('/film');
  }
}
