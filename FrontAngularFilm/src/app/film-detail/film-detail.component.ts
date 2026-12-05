import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FilmService } from '../film/film.service';
import { Film } from '../film/film.model';

@Component({
  selector: 'app-film-detail',
  templateUrl: './film-detail.component.html',
  styleUrls: ['./film-detail.component.css'],
  imports: [RouterLink, DatePipe, DecimalPipe],
})
export class FilmDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private filmService = inject(FilmService);

  film = signal<Film | null>(null);
  notFound = signal(false);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.filmService.get(id).subscribe({
      next: (film) => this.film.set(film),
      error: () => this.notFound.set(true),
    });
  }
}
