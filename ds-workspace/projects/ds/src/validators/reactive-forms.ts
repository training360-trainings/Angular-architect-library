import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import {
  isValidLotNumber,
  isValidPartNumber,
  isValidWorkOrder,
  lotLineCode,
} from './production-validators';

function stringValidator(kind: string, isValid: (value: string) => boolean): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;
    return value && !isValid(value) ? { [kind]: true } : null;
  };
}

/**
 * Reactive Forms adapterek ugyanazokhoz az ellenőrzőkhöz – a még Reactive Formst használó
 * (pl. Angular 19-ről frissített) alkalmazásokhoz.
 *
 * @example
 * new FormControl('', [Validators.required, DsValidators.partNumber()])
 * new FormGroup({ line, lotNumber }, { validators: DsValidators.lotMatchesLine('lotNumber', 'line') })
 */
export const DsValidators = {
  partNumber: (): ValidatorFn => stringValidator('partNumber', isValidPartNumber),
  workOrder: (): ValidatorFn => stringValidator('workOrder', isValidWorkOrder),
  lotNumber: (): ValidatorFn => stringValidator('lotNumber', isValidLotNumber),

  /** FormGroup szintű validátor: a lot-szám sorkódja egyezzen a sorral. */
  lotMatchesLine:
    (lotKey: string, lineKey: string): ValidatorFn =>
    (group: AbstractControl): ValidationErrors | null => {
      const expected = group.get(lineKey)?.value as string | null;
      const actual = lotLineCode((group.get(lotKey)?.value as string | null) ?? '');
      return expected && actual && actual !== expected
        ? { lotLineMismatch: { expected } }
        : null;
    },
};
