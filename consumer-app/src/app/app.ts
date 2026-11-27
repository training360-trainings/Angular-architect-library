import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, min, required } from '@angular/forms/signals';
import { DS_VERSION } from '@cherryapp/ds';
import { DsButton } from '@cherryapp/ds/button';
import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { lotNumber } from '@cherryapp/ds/validators';
import { NzFormModule } from 'ng-zorro-antd/form';

interface Receipt {
  lotNumber: string;
  quantity: number | null;
}

/**
 * Raktári átvétel – külön alkalmazás, amely a @cherryapp/ds-t npm csomagként használja
 * (nem a forráskódból, mint a ds-workspace Gyártósor portálja).
 */
@Component({
  selector: 'app-root',
  imports: [
    FormField,
    FormRoot,
    DsButton,
    DsFormField,
    DsLotNumberInput,
    DsQuantityInput,
    NzFormModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly version = DS_VERSION;
  protected readonly received = signal<Receipt[]>([]);

  private readonly model = signal<Receipt>({ lotNumber: '', quantity: null });

  protected readonly receipt = form(
    this.model,
    (path) => {
      required(path.lotNumber);
      lotNumber(path.lotNumber);
      required(path.quantity);
      min(path.quantity, 1);
    },
    {
      submission: {
        action: async (field) => {
          this.received.update((list) => [field().value(), ...list]);
          this.model.set({ lotNumber: '', quantity: null });
          this.receipt().reset();
          return undefined;
        },
      },
    },
  );
}
