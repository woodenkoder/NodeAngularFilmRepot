import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LIST_NAMES, ListsService, UserLists } from '../lists/lists.service';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'],
  imports: [RouterLink, TranslatePipe],
})
export class UserDashboardComponent implements OnInit {
  private listsService = inject(ListsService);

  readonly listNames = LIST_NAMES;
  lists = signal<UserLists | null>(null);

  ngOnInit() {
    this.listsService.load().subscribe((lists) => this.lists.set(lists));
  }
}
