/*
 * Tiszta TypeScript ellenőrzők – nincs bennük Angular.
 * Ugyanezek a függvények működnek Signal Formsszal, Reactive Formsszal, backend oldalon (Node)
 * és unit tesztben is.
 *
 * A formátumok egy kitalált gyár szabályai (képzési példa).
 */

/** Cikkszám: 3 betű – 5 számjegy – opcionális 2 jegyű revízió. Pl. `VLV-10234-A1`. */
export function isValidPartNumber(value: string): boolean {
  return /^[A-Z]{3}-\d{5}(-[A-Z0-9]{2})?$/.test(value.trim());
}

/** Gyártási rendelés: `WO-` + 7 számjegy. Pl. `WO-1234567`. */
export function isValidWorkOrder(value: string): boolean {
  return /^WO-\d{7}$/.test(value.trim());
}

const LOT_PATTERN = /^L(\d{2})-(\d{2})(\d{2})(\d{2})-(\d{3})$/;

/**
 * Lot-szám: `L<sor>-<ÉÉHHNN>-<sorszám>`, pl. `L03-261127-014`.
 * A sor 01–99, a dátumnak létező napnak kell lennie, a sorszám 001–999.
 */
export function isValidLotNumber(value: string): boolean {
  const match = LOT_PATTERN.exec(value.trim());
  if (!match) {
    return false;
  }
  const [, line, yy, mm, dd, seq] = match.map(Number) as number[];
  const date = new Date(2000 + yy, mm - 1, dd);
  const realDate =
    date.getFullYear() === 2000 + yy && date.getMonth() === mm - 1 && date.getDate() === dd;
  return line > 0 && seq > 0 && realDate;
}

/** A lot-számból a sor kódja (`L03-261127-014` → `L03`), vagy `undefined`. */
export function lotLineCode(value: string): string | undefined {
  return LOT_PATTERN.test(value.trim()) ? value.trim().slice(0, 3) : undefined;
}
