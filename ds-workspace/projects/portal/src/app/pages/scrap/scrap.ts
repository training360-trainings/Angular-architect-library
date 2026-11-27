import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, max, maxLength, min, required } from '@angular/forms/signals';
import { DsButton } from '@cherryapp/ds/button';
import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { LineDirectory } from '@cherryapp/ds/lines';
import { lotMatchesLine, lotNumber, partNumber, workOrder } from '@cherryapp/ds/validators';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzSelectModule } from 'ng-zorro-antd/select';

import { DEFECT_CODES } from '../../data/production';

export interface ScrapReport {
  line: string;
  workOrder: string;
  partNumber: string;
  lotNumber: string;
  defectCode: string;
  quantity: number | null;
  comment: string;
}

const EMPTY: ScrapReport = {
  line: '',
  workOrder: '',
  partNumber: '',
  lotNumber: '',
  defectCode: '',
  quantity: null,
  comment: '',
};

@Component({
  selector: 'app-scrap',
  imports: [
    FormField,
    FormRoot,
    DsButton,
    DsFormField,
    DsLotNumberInput,
    DsQuantityInput,
    NzFormModule,
    NzInputModule,
    NzResultModule,
    NzSelectModule,
  ],
  templateUrl: './scrap.html',
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      column-gap: var(--ds-space-3);
    }
  `,
})
export class Scrap {
  /** A sorok listája a közös service-ből (ugyanaz, mint az Andon táblán). */
  protected readonly lines = inject(LineDirectory).lines;
  protected readonly defectCodes = DEFECT_CODES;

  private readonly model = signal<ScrapReport>({ ...EMPTY });

  protected readonly saved = signal<ScrapReport | null>(null);

  protected readonly report = form(
    this.model,
    (path) => {
      required(path.line);
      required(path.workOrder);
      workOrder(path.workOrder);
      required(path.partNumber);
      partNumber(path.partNumber);
      required(path.lotNumber);
      lotNumber(path.lotNumber);
      // Mezők közötti szabály: a lot sorkódja = a kiválasztott sor
      lotMatchesLine(path.lotNumber, path.line);
      required(path.defectCode);
      required(path.quantity);
      min(path.quantity, 1);
      max(path.quantity, 10000);
      // Feltételes szabály: „Egyéb” hibakódnál kötelező a megjegyzés
      required(path.comment, {
        when: ({ valueOf }) => valueOf(path.defectCode) === 'OTHER',
        message: 'Egyéb hibakódnál írja le a hibát.',
      });
      maxLength(path.comment, 500);
    },
    {
      submission: {
        action: async (field) => {
          // Itt hívnánk a backendet (pl. MES / minőségügyi rendszer); a demóban csak nyugtázzuk.
          this.saved.set(field().value());
          return undefined;
        },
      },
    },
  );

  protected newReport(): void {
    // A sort és a rendelést megtartjuk: egymás után többet is rögzítenek ugyanarról
    const { line, workOrder, partNumber } = this.model();
    this.model.set({ ...EMPTY, line, workOrder, partNumber });
    this.report().reset();
    this.saved.set(null);
  }
}
