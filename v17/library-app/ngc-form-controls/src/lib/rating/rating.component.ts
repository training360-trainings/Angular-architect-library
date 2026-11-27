import { Component, computed, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ngc-rating',
  standalone: true,
  templateUrl: './rating.component.html',
  styleUrl: './rating.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingComponent),
      multi: true,
    },
  ],
})
export class RatingComponent implements ControlValueAccessor {
  /** Number of stars. */
  max = input(5);
  /** Accessible label of the whole control. */
  label = input('Rating');

  stars = computed(() => Array.from({ length: this.max() }, (_, i) => i + 1));

  value = 0;
  hovered = 0;
  disabled = false;

  private onChange: (value: number) => void = () => {
    /* no-op until the forms API registers a callback */
  };
  private onTouched: () => void = () => {
    /* no-op until the forms API registers a callback */
  };

  rate(value: number): void {
    if (this.disabled) {
      return;
    }
    this.value = value;
    this.onChange(value);
    this.onTouched();
  }

  markAsTouched(): void {
    this.onTouched();
  }

  writeValue(value: number | null): void {
    this.value = value ?? 0;
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
