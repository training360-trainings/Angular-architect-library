import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, min, required } from '@angular/forms/signals';
import { DsButton } from '@cherryapp/ds/button';
import { DsQuantityInput, DsShift, DsShiftPicker, currentShift } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';

export interface Handover {
  shift: DsShift;
  operator: string;
  produced: number | null;
  scrap: number | null;
  openIssue: boolean;
  notes: string;
}

@Component({
  selector: 'app-handover',
  imports: [
    JsonPipe,
    FormField,
    FormRoot,
    DsButton,
    DsFormField,
    DsQuantityInput,
    DsShiftPicker,
    NzCheckboxModule,
    NzFormModule,
    NzInputModule,
  ],
  templateUrl: './handover.html',
})
export class HandoverPage {
  private readonly model = signal<Handover>({
    shift: currentShift(),
    operator: '',
    produced: null,
    scrap: null,
    openIssue: false,
    notes: '',
  });

  protected readonly saved = signal<Handover | null>(null);

  protected readonly handover = form(
    this.model,
    (path) => {
      required(path.operator);
      required(path.produced);
      min(path.produced, 0);
      min(path.scrap, 0);
      maxLength(path.notes, 1000);
    },
    {
      submission: {
        action: async (field) => {
          this.saved.set(field().value());
          return undefined;
        },
      },
    },
  );
}
