import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  CountrySelectorComponent,
  NgcFormControlsComponent,
  RatingComponent,
} from 'ngc-form-controls';

@Component({
  standalone: true,
  imports: [
    JsonPipe,
    ReactiveFormsModule,
    CountrySelectorComponent,
    RatingComponent,
    NgcFormControlsComponent,
  ],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'library-app';

  form = inject(NonNullableFormBuilder).group({
    country: 'HU',
    rating: 3,
  });
}
