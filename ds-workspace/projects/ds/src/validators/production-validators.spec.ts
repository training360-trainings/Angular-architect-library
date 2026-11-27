import {
  isValidLotNumber,
  isValidPartNumber,
  isValidWorkOrder,
  lotLineCode,
} from './production-validators';

// Tiszta függvények: TestBed sem kell, a leggyorsabb és legolcsóbb tesztek.
describe('gyártási ellenőrzők', () => {
  it('cikkszám: revízióval és anélkül', () => {
    expect(isValidPartNumber('VLV-10234-A1')).toBe(true);
    expect(isValidPartNumber('VLV-10234')).toBe(true);
    expect(isValidPartNumber('vlv-10234')).toBe(false);
    expect(isValidPartNumber('VLV-1023')).toBe(false);
  });

  it('gyártási rendelés: WO- + 7 számjegy', () => {
    expect(isValidWorkOrder('WO-1234567')).toBe(true);
    expect(isValidWorkOrder('WO-123456')).toBe(false);
  });

  it('lot-szám: helyes formátum, létező nap', () => {
    expect(isValidLotNumber('L03-261127-014')).toBe(true);
    expect(isValidLotNumber('L03-240229-001')).toBe(true); // szökőnap
  });

  it.each([
    ['L03-261332-014', 'nem létező nap'],
    ['L03-250229-001', 'február 29. nem szökőévben'],
    ['L00-261127-014', 'nincs 00-s sor'],
    ['L03-261127-000', 'a sorszám 001-től indul'],
    ['L3-261127-014', 'rossz formátum'],
  ])('lot-szám elutasítva: %s (%s)', (value) => {
    expect(isValidLotNumber(value)).toBe(false);
  });

  it('lotLineCode: a lot-számból a sor kódja', () => {
    expect(lotLineCode('L03-261127-014')).toBe('L03');
    expect(lotLineCode('hibás')).toBeUndefined();
  });
});
