import { InjectionToken } from '@angular/core';
import { IconDefinition } from '@ant-design/icons-angular';

/** Validációs hibaüzenetek a hiba `kind` mezője szerint. `{név}` helyére a hiba azonos nevű mezője kerül. */
export type DsErrorMessages = Record<string, string>;

export interface DsConfig {
  /** Márkaszín (NG-Zorro `primaryColor`). */
  primaryColor: string;
  /** A sötét NG-Zorro téma CSS fájljának útvonala (az alkalmazás assetjei között). */
  darkThemeHref: string;
  /** Hibaüzenetek, a beépítettek felülírhatók. */
  errorMessages: DsErrorMessages;
}

/** Az alkalmazás által megadható beállítások: minden mező opcionális. */
export type DsOptions = Partial<Omit<DsConfig, 'errorMessages'>> & {
  errorMessages?: DsErrorMessages;
  /** Az alkalmazás saját ikonjai (a design system ikonjai mellé). */
  icons?: IconDefinition[];
};

export const DEFAULT_ERROR_MESSAGES: DsErrorMessages = {
  required: 'Kötelező mező.',
  email: 'Érvénytelen e-mail-cím.',
  minLength: 'Legalább {minLength} karakter kell.',
  maxLength: 'Legfeljebb {maxLength} karakter lehet.',
  min: 'A legkisebb érték: {min}.',
  max: 'A legnagyobb érték: {max}.',
  pattern: 'Érvénytelen formátum.',
  // @cherryapp/ds/validators
  partNumber: 'Érvénytelen cikkszám (minta: VLV-10234-A1).',
  workOrder: 'Érvénytelen rendelésszám (minta: WO-1234567).',
  lotNumber: 'Érvénytelen lot-szám (minta: L03-261127-014).',
  lotLineMismatch: 'A lot-szám nem ehhez a sorhoz tartozik (várt sor: {expected}).',
};

export const DEFAULT_DS_CONFIG: DsConfig = {
  primaryColor: '#0b5cad',
  darkThemeHref: 'themes/ng-zorro-antd.dark.min.css',
  errorMessages: DEFAULT_ERROR_MESSAGES,
};

/**
 * A design system beállításai. `provideDs()` adja meg; ha hiányzik, az alapértékek érvényesek,
 * így a komponensek önállóan (pl. tesztben) is működnek.
 */
export const DS_CONFIG = new InjectionToken<DsConfig>('DS_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_DS_CONFIG,
});
