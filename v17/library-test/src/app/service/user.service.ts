import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User } from '../model/user';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);

  apiUrl = 'https://nettuts.hu/jms/joe/users';

  list$ = new BehaviorSubject<User[]>([]);

  selected$ = new BehaviorSubject<User>(new User());

  loadAll(): void {
    this.http.get<User[]>(this.apiUrl).subscribe((users) => this.list$.next(users));
  }

  load(id: number): void {
    this.http.get<User>(`${this.apiUrl}/${id}`).subscribe((user) => this.selected$.next(user));
  }

  /** Clears the selection, e.g. before creating a new user. */
  reset(): void {
    this.selected$.next(new User());
  }

  save(user: User): Observable<User> {
    const request$ = user.id
      ? this.http.patch<User>(`${this.apiUrl}/${user.id}`, user)
      : this.http.post<User>(this.apiUrl, user);
    return request$.pipe(tap(() => this.loadAll()));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(tap(() => this.loadAll()));
  }
}
