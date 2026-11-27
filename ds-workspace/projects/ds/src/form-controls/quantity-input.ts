import { Component, computed, input, model, output, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { NzInputModule } from 'ng-zorro-antd/input';

const formatter = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0 });

/** Egész mennyiség kiolvasása a beírt szövegből (`1 250` → `1250`). Üres szöveg → `null`. */
export function parseQuantity(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

/** Mennyiség megjelenítése ezres tagolással (`1250` → `1 250`). */
export function formatQuantity(value: number | null): string {
  return value === null ? '' : formatter.format(value);
}

/**
 * Darabszám mező: a modellben szám (vagy `null`), a mezőben tagolt szöveg + mértékegység.
 *
 * Gépelés közben a beírt szöveget hagyjuk békén (különben ugrálna a kurzor),
 * kilépéskor formázzuk.
 */
@Component({
  selector: 'ds-quantity-input',
  imports: [NzInputModule],
  template: `
    <nz-input-wrapper>
      <input
        nz-input
        [id]="inputId()"
        [value]="text()"
        [disabled]="disabled()"
        [nzStatus]="invalid() && touched() ? 'error' : ''"
        inputmode="numeric"
        autocomplete="off"
        (input)="onInput($event)"
        (blur)="onBlur()"
      />
      <span nzInputAddonAfter>{{ unit() }}</span>
    </nz-input-wrapper>
  `,
})
export class DsQuantityInput implements FormValueControl<number | null> {
  readonly value = model<number | null>(null);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();
  readonly inputId = input<string>();
  /** Mértékegység (utótag). */
  readonly unit = input('db');

  /** Szerkesztés közben a nyers szöveg, egyébként `null`. */
  private readonly editing = signal<string | null>(null);

  protected readonly text = computed(() => this.editing() ?? formatQuantity(this.value()));

  protected onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.editing.set(raw);
    this.value.set(parseQuantity(raw));
  }

  protected onBlur(): void {
    this.editing.set(null);
    this.touch.emit();
  }
}
