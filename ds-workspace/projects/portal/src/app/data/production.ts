/** Kitalált gyár törzsadatai a demóhoz. */

export interface ProductionLine {
  code: string;
  name: string;
}

export const LINES: readonly ProductionLine[] = [
  { code: 'L01', name: 'Előszerelés' },
  { code: 'L02', name: 'Megmunkálás' },
  { code: 'L03', name: 'Végszerelés' },
  { code: 'L04', name: 'Tesztállomás' },
  { code: 'L05', name: 'Csomagolás' },
];

export interface DefectCode {
  code: string;
  label: string;
}

export const DEFECT_CODES: readonly DefectCode[] = [
  { code: 'SCRATCH', label: 'Karcolás, felületi hiba' },
  { code: 'DIMENSION', label: 'Méreteltérés' },
  { code: 'LEAK', label: 'Tömítetlenség' },
  { code: 'MISSING', label: 'Hiányzó alkatrész' },
  { code: 'OTHER', label: 'Egyéb (megjegyzésben)' },
];
