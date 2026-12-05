import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FilmService } from './film.service';
import { Film } from './film.model';

@Component({
  selector: 'app-film',
  templateUrl: './film.component.html',
  styleUrls: ['./film.component.css'],
  imports: [RouterLink, DecimalPipe],
})
export class FilmComponent implements OnInit {
  private filmService = inject(FilmService);

  films = signal<Film[]>([]);
  loading = signal(true);
  error = signal(false);

  ngOnInit() {
    this.filmService.list().subscribe({
      next: (films) => {
        this.films.set(films);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
