import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="container py-5 text-center">
      <h1>{{ 'notFound.title' | translate }}</h1>
      <p>{{ 'notFound.message' | translate }}</p>
      <a routerLink="/film" class="btn btn-primary">{{ 'notFound.backToFilms' | translate }}</a>
    </section>
  `,
})
export class NotFoundComponent {}
