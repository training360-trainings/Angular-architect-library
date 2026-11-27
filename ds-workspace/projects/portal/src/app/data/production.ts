/** Kitalált gyár törzsadatai a demóhoz. */

// A gyártósorok listája a @cherryapp/ds/lines LineDirectory service-ből jön (step-06).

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
