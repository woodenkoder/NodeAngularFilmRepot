import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LIST_NAMES, ListName, ListsService, UserLists } from '../lists/lists.service';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'],
  imports: [RouterLink],
})
export class UserDashboardComponent implements OnInit {
  private listsService = inject(ListsService);

  readonly listNames = LIST_NAMES;
  readonly titles: Record<ListName, string> = {
    watchlist: 'Watchlist',
    favorites: 'Favorites',
    watched: 'Already watched',
  };
  lists = signal<UserLists | null>(null);

  ngOnInit() {
    this.listsService.load().subscribe((lists) => this.lists.set(lists));
  }
}
