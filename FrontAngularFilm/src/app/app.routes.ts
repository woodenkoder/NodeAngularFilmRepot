import { Routes } from '@angular/router';
import { RegisterComponent } from './register/register.component';
import { LoginComponent } from './login/login.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { UserSettingsComponent } from './user-settings/user-settings.component';
import { FilmSettingsComponent } from './film-settings/film-settings.component';
import { FilmComponent } from './film/film.component';
import { FilmDetailComponent } from './film-detail/film-detail.component';

export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: UserDashboardComponent },
  { path: 'user-settings', component: UserSettingsComponent },
  { path: 'film-settings', component: FilmSettingsComponent },
  { path: 'film', component: FilmComponent },
  { path: 'film/:id', component: FilmDetailComponent },
  { path: '', pathMatch: 'full', redirectTo: 'film' },
];
