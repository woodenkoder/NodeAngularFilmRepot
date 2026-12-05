import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LayoutModule } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import { RouterModule, Routes } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { RegisterComponent } from './register/register.component';
import {RegisterService} from "./register/register.service";
import {FormsModule} from "@angular/forms";
import {ToastrModule} from "ngx-toastr";
import {ConfirmationPopoverModule} from "angular-confirmation-popover";
import { LoginComponent } from './login/login.component';
import {LoginService} from "./login/login.service";
import { SessionComponent } from './session/session.component';
import {SessionService} from "./session/session.service";
import { FilmSettingsComponent } from './film-settings/film-settings.component';
import { UserSettingsComponent } from './user-settings/user-settings.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { FilmComponent } from './film/film.component';

const appRoutes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: UserDashboardComponent },
  { path: 'user-settings', component: UserSettingsComponent },
  { path: 'film-settings', component: FilmSettingsComponent },
  { path: 'film', component: FilmComponent },

];

@NgModule({ declarations: [
        AppComponent,
        DashboardComponent,
        RegisterComponent,
        LoginComponent,
        SessionComponent,
        FilmSettingsComponent,
        UserSettingsComponent,
        UserDashboardComponent,
        FilmComponent,
    ],
    bootstrap: [AppComponent], imports: [BrowserModule,
        LayoutModule,
        MatToolbarModule,
        MatButtonModule,
        MatSidenavModule,
        MatIconModule,
        MatListModule,
        BrowserAnimationsModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatGridListModule,
        MatCardModule,
        MatMenuModule,
        RouterModule.forRoot(appRoutes, {}),
        ToastrModule.forRoot(),
        FormsModule,
        ConfirmationPopoverModule.forRoot({
            confirmButtonType: 'danger' // set defaults here
        })], providers: [
        RegisterService,
        LoginService,
        SessionService,
        provideHttpClient(withInterceptorsFromDi()),
    ] })
export class AppModule { }
