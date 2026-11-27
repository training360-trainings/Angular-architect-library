import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';

import { DsLotNumberInput, formatLotNumber } from './lot-number-input';

@Component({
  imports: [FormField, DsLotNumberInput],
  template: `<ds-lot-number-input [formField]="f.lot" />`,
})
class SignalHost {
  readonly model = signal({ lot: '' });
  readonly f = form(this.model);
}

@Component({
  imports: [ReactiveFormsModule, DsLotNumberInput],
  template: `<ds-lot-number-input [formControl]="control" />`,
})
class ReactiveHost {
  readonly control = new FormControl('', { nonNullable: true });
}

function typeInto(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('blur'));
}

describe('DsLotNumberInput', () => {
  it('formatLotNumber: tagol, a nem számjegyeket és a felesleget eldobja', () => {
    expect(formatLotNumber('03261127014')).toBe('L03-261127-014');
    expect(formatLotNumber('L03 2611 27 014 999')).toBe('L03-261127-014');
    expect(formatLotNumber('0326')).toBe('L03-26');
    expect(formatLotNumber('')).toBe('');
  });

  it('Signal Forms: a modellbe a formázott érték kerül, kilépéskor touched lesz', async () => {
    const fixture = TestBed.createComponent(SignalHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;

    typeInto(input, '03261127014');
    await fixture.whenStable();

    const host = fixture.componentInstance;
    expect(host.model().lot).toBe('L03-261127-014');
    expect(input.value).toBe('L03-261127-014');
    expect(host.f.lot().touched()).toBe(true);
  });

  it('Reactive Formsszal is működik (FormControl), külön adapter nélkül', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;

    typeInto(input, '03261127014');
    await fixture.whenStable();
    expect(fixture.componentInstance.control.value).toBe('L03-261127-014');

    fixture.componentInstance.control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});
