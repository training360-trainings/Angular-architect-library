import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, ValidationError } from '@angular/forms/signals';
import { NzFormModule } from 'ng-zorro-antd/form';

import { DS_CONFIG } from '@cherryapp/ds/core';

/**
 * Egységes űrlapmező-keret: címke, segédszöveg, hibaüzenet.
 *
 * A Signal Forms mezőből (`[field]`) olvassa a kötelezőséget és a hibákat,
 * a hibaüzenetet pedig a `provideDs({ errorMessages })` beállításból veszi.
 *
 * @example
 * <ds-form-field label="E-mail" [field]="form.email" for="email">
 *   <input nz-input id="email" [formField]="form.email" />
 * </ds-form-field>
 */
@Component({
  selector: 'ds-form-field',
  imports: [NzFormModule],
  template: `
    <nz-form-item>
      <nz-form-label [nzFor]="for()" [nzRequired]="required()">{{ label() }}</nz-form-label>
      <nz-form-control
        [nzValidateStatus]="showError() ? 'error' : ''"
        [nzErrorTip]="errorText()"
        [nzExtra]="hint()"
      >
        <ng-content />
      </nz-form-control>
    </nz-form-item>
  `,
})
export class DsFormField {
  private readonly config = inject(DS_CONFIG);

  readonly label = input.required<string>();
  /** A Signal Forms mező, amelynek az állapotát mutatjuk. */
  readonly field = input<FieldTree<unknown>>();
  /** A belső input `id`-ja (a címke erre mutat). */
  readonly for = input<string>();
  readonly hint = input<string>();

  private readonly state = computed(() => this.field()?.());

  protected readonly required = computed(() => this.state()?.required() ?? false);

  protected readonly showError = computed(() => {
    const state = this.state();
    return !!state && state.touched() && state.invalid();
  });

  protected readonly errorText = computed(() => {
    const error = this.state()?.errors()[0];
    return error ? this.message(error) : '';
  });

  private message(error: ValidationError): string {
    if (error.message) {
      return error.message;
    }
    const template = this.config.errorMessages[error.kind] ?? error.kind;
    return template.replace(/\{(\w+)\}/g, (_, key: string) =>
      String((error as unknown as Record<string, unknown>)[key] ?? ''),
    );
  }
}
