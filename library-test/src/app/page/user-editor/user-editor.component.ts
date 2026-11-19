import { JsonPipe, Location } from '@angular/common';
import { Component, effect, inject, input, numberAttribute } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CountrySelectorComponent } from 'ngc-form-controls';
import { UserService } from '../../service/user.service';

@Component({
  selector: 'app-user-editor',
  standalone: true,
  imports: [JsonPipe, ReactiveFormsModule, CountrySelectorComponent],
  templateUrl: './user-editor.component.html',
  styleUrl: './user-editor.component.css',
})
export class UserEditorComponent {
  private location = inject(Location);
  private userService = inject(UserService);

  /** Route parameter (:id), bound by withComponentInputBinding(). Route params are strings. */
  id = input(0, { transform: numberAttribute });

  user = toSignal(this.userService.selected$, { requireSync: true });

  errorMessage = '';

  userForm = inject(NonNullableFormBuilder).group({
    id: 0,
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    category: [''],
    country: [''],
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (id > 0) {
        this.userService.load(id);
      } else {
        // New user: do not keep the previously edited user in the form.
        this.userService.reset();
      }
      // reset() emits synchronously, and toSignal() turns it into a signal write.
    }, { allowSignalWrites: true });

    effect(() => {
      this.userForm.reset(this.user());
    });
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    this.userService.save(this.userForm.getRawValue()).subscribe({
      next: () => this.location.back(),
      error: () => (this.errorMessage = 'Saving failed. Please try again.'),
    });
  }
}
