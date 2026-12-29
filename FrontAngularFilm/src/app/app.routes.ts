import { Routes } from '@angular/router';
import { RegisterComponent } from './register/register.component';
import { LoginComponent } from './login/login.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { UserSettingsComponent } from './user-settings/user-settings.component';
import { FilmSettingsComponent } from './film-settings/film-settings.component';
import { FilmComponent } from './film/film.component';
import { FilmDetailComponent } from './film-detail/film-detail.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { adminGuard, authGuard } from './auth/auth.guards';

export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: UserDashboardComponent, canActivate: [authGuard] },
  { path: 'user-settings', component: UserSettingsComponent, canActivate: [adminGuard] },
  { path: 'film-settings', component: FilmSettingsComponent, canActivate: [adminGuard] },
  { path: 'film', component: FilmComponent },
  { path: 'film/:id', component: FilmDetailComponent },
  { path: '', pathMatch: 'full', redirectTo: 'film' },
  { path: '**', component: NotFoundComponent },
];
