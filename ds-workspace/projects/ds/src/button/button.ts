import { Component, computed, input, output } from '@angular/core';
import { NzButtonModule, NzButtonType } from 'ng-zorro-antd/button';

/** A design system által engedélyezett gombváltozatok. */
export type DsButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

/**
 * Egységes gomb az NG-Zorro `nz-button` köré.
 *
 * Miért nem használjuk közvetlenül az `nz-button`-t? Mert így a design system dönti el,
 * milyen változatok léteznek, és egy helyen lehet változtatni rajtuk.
 *
 * @example
 * <ds-button variant="danger" (pressed)="delete()">Törlés</ds-button>
 */
@Component({
  selector: 'ds-button',
  imports: [NzButtonModule],
  template: `
    <button
      nz-button
      [nzType]="nzType()"
      [nzDanger]="variant() === 'danger'"
      [type]="type()"
      [disabled]="disabled()"
      (click)="onClick()"
    >
      <ng-content />
    </button>
  `,
})
export class DsButton {
  readonly variant = input<DsButtonVariant>('primary');
  readonly type = input<'button' | 'submit'>('button');
  readonly disabled = input(false);

  /** Kattintáskor jelez (letiltott állapotban nem). */
  readonly pressed = output<void>();

  protected readonly nzType = computed<NzButtonType>(() => {
    switch (this.variant()) {
      case 'secondary':
        return 'default';
      case 'link':
        return 'link';
      default:
        return 'primary';
    }
  });

  protected onClick(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
