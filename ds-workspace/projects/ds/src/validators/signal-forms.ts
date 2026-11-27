import {
  PathKind,
  SchemaPath,
  SchemaPathRules,
  ValidationError,
  ValidationErrorOptions,
  validate,
} from '@angular/forms/signals';

import {
  isValidLotNumber,
  isValidPartNumber,
  isValidWorkOrder,
  lotLineCode,
} from './production-validators';

type StringPath<TPathKind extends PathKind> = SchemaPath<
  string,
  SchemaPathRules.Supported,
  TPathKind
>;

/**
 * Közös minta: az üres értéket nem ellenőrizzük (arra a `required()` való),
 * hibánál `kind` alapján a `ds-form-field` keresi meg az üzenetet.
 */
function stringRule<TPathKind extends PathKind>(
  path: StringPath<TPathKind>,
  kind: string,
  isValid: (value: string) => boolean,
  options?: ValidationErrorOptions,
): void {
  validate(path, ({ value }) => {
    const current = value();
    return current && !isValid(current) ? { kind, ...options } : undefined;
  });
}

/** Signal Forms szabály: cikkszám. */
export function partNumber<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  options?: ValidationErrorOptions,
): void {
  stringRule(path, 'partNumber', isValidPartNumber, options);
}

/** Signal Forms szabály: gyártási rendelés száma. */
export function workOrder<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  options?: ValidationErrorOptions,
): void {
  stringRule(path, 'workOrder', isValidWorkOrder, options);
}

/** Signal Forms szabály: lot-szám formátuma. */
export function lotNumber<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  options?: ValidationErrorOptions,
): void {
  stringRule(path, 'lotNumber', isValidLotNumber, options);
}

/** A `lotLineMismatch` hiba: a várt sor kódja a `{expected}` helyére kerül az üzenetben. */
export interface LotLineMismatchError extends ValidationError {
  readonly kind: 'lotLineMismatch';
  readonly expected: string;
}

/**
 * Mezők közötti szabály: a lot-szám sorkódja egyezzen a kiválasztott sorral.
 * A hiba a lot-szám mezőn jelenik meg; a `valueOf()` egy másik mező értékét olvassa.
 */
export function lotMatchesLine<TPathKind extends PathKind = PathKind.Root>(
  lot: StringPath<TPathKind>,
  line: StringPath<TPathKind>,
): void {
  validate(lot, ({ value, valueOf }) => {
    const expected = valueOf(line);
    const actual = lotLineCode(value());
    if (!expected || !actual || actual === expected) {
      return undefined;
    }
    const error: LotLineMismatchError = { kind: 'lotLineMismatch', expected };
    return error;
  });
}
