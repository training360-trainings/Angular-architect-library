import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../model/user';
import { UserService } from '../../service/user.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [AsyncPipe, RouterLink],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css',
})
export class UserComponent implements OnInit {
  private userService = inject(UserService);

  users$ = this.userService.list$;

  ngOnInit(): void {
    this.userService.loadAll();
  }

  onRemove(user: User): void {
    if (!confirm(`Delete ${user.name}?`)) {
      return;
    }
    this.userService.remove(user.id).subscribe();
  }
}
