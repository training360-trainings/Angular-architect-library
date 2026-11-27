import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { NzSegmentedModule, NzSegmentedOption } from 'ng-zorro-antd/segmented';

/** Háromműszakos rend. */
export type DsShift = 'morning' | 'afternoon' | 'night';

export const DS_SHIFTS: readonly NzSegmentedOption[] = [
  { value: 'morning', label: 'Délelőtt (6–14)' },
  { value: 'afternoon', label: 'Délután (14–22)' },
  { value: 'night', label: 'Éjszaka (22–6)' },
];

/** Melyik műszak tart az adott időpontban. */
export function currentShift(date: Date = new Date()): DsShift {
  const hour = date.getHours();
  if (hour >= 6 && hour < 14) {
    return 'morning';
  }
  return hour >= 14 && hour < 22 ? 'afternoon' : 'night';
}

/**
 * Műszakválasztó az NG-Zorro `nz-segmented` köré.
 *
 * Az `nz-segmented` régi típusú (ControlValueAccessor) komponens, ezért belül `ngModel`-lel kötjük,
 * kifelé viszont Signal Forms vezérlőként (`FormValueControl`) viselkedik. Ez a minta
 * bármelyik NG-Zorro űrlapelem becsomagolására használható.
 */
@Component({
  selector: 'ds-shift-picker',
  imports: [FormsModule, NzSegmentedModule],
  template: `
    <nz-segmented
      [nzOptions]="options"
      [ngModel]="value()"
      (ngModelChange)="onChange($event)"
      [nzDisabled]="disabled()"
    />
  `,
})
export class DsShiftPicker implements FormValueControl<DsShift> {
  readonly value = model<DsShift>(currentShift());
  readonly disabled = input(false);
  readonly touch = output<void>();

  protected readonly options = [...DS_SHIFTS];

  protected onChange(value: DsShift): void {
    this.value.set(value);
    this.touch.emit();
  }
}
