import { Component, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { NzInputModule } from 'ng-zorro-antd/input';

/**
 * Lot-szám formázása gépelés közben: `L03-261127-014`
 * (sor kódja – gyártás napja ÉÉHHNN – sorszám). Csak a számjegyeket tartja meg, legfeljebb 11-et.
 */
export function formatLotNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (!digits) {
    return '';
  }
  return [`L${digits.slice(0, 2)}`, digits.slice(2, 8), digits.slice(8, 11)]
    .filter((part) => part && part !== 'L')
    .join('-');
}

/**
 * Lot-szám mező.
 *
 * Signal Forms egyéni vezérlő: elég a `FormValueControl` szerződést teljesíteni
 * (`value` model), nincs szükség `ControlValueAccessor`-ra és providerre.
 * A `disabled`, `invalid`, `touched` inputokat és a `touch` outputot a `[formField]` köti be.
 *
 * @example
 * <ds-lot-number-input inputId="lot" [formField]="form.lotNumber" />
 */
@Component({
  selector: 'ds-lot-number-input',
  imports: [NzInputModule],
  template: `
    <input
      nz-input
      [id]="inputId()"
      [value]="value()"
      [disabled]="disabled()"
      [nzStatus]="invalid() && touched() ? 'error' : ''"
      placeholder="L03-261127-014"
      inputmode="numeric"
      autocomplete="off"
      spellcheck="false"
      (input)="onInput($event)"
      (blur)="touch.emit()"
    />
  `,
})
export class DsLotNumberInput implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();

  /** A belső `<input>` id-ja (a `ds-form-field` címkéje erre mutat). */
  readonly inputId = input<string>();

  protected onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const formatted = formatLotNumber(element.value);
    // A formázott értéket visszaírjuk, hogy a tagolás azonnal megjelenjen
    element.value = formatted;
    this.value.set(formatted);
  }
}
