import { LowerCasePipe } from '@angular/common';
import { Component, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface Country {
  code: string;
  name: string;
}

@Component({
  selector: 'ngc-country-selector',
  standalone: true,
  imports: [LowerCasePipe],
  templateUrl: './country-selector.component.html',
  styleUrl: './country-selector.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CountrySelectorComponent),
      multi: true,
    },
  ],
})
export class CountrySelectorComponent implements ControlValueAccessor {
  countries: Country[] = [
    { code: 'HU', name: 'HUN' },
    { code: 'US', name: 'USA' },
    { code: 'NL', name: 'NL' },
    { code: 'JM', name: 'JM' },
    { code: 'SZ', name: 'SZ' },
  ];
  selected = '';
  disabled = false;

  // No-op defaults: the component must also work without a form control.
  private onChanged: (value: string) => void = () => {
    /* no-op until the forms API registers a callback */
  };
  private onTouched: () => void = () => {
    /* no-op until the forms API registers a callback */
  };

  selectCountry(code: string): void {
    if (this.disabled) {
      return;
    }
    this.selected = code;
    this.onChanged(code);
    this.onTouched();
  }

  writeValue(value: string | null): void {
    this.selected = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChanged = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
