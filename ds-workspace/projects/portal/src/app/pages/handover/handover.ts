import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  maxLength,
  min,
  required,
  validate,
} from '@angular/forms/signals';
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
      // Mezők közötti szabály, közvetlenül validate()-tel
      validate(path.scrap, ({ value, valueOf }) => {
        const produced = valueOf(path.produced);
        const scrap = value();
        return scrap !== null && produced !== null && scrap > produced
          ? { kind: 'scrapTooHigh', message: 'A selejt nem lehet több a legyártott mennyiségnél.' }
          : undefined;
      });
      // Feltételes szabály: nyitott hibánál kötelező leírni
      required(path.notes, {
        when: ({ valueOf }) => valueOf(path.openIssue),
        message: 'Nyitott hibánál írja le, mi a teendő.',
      });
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
