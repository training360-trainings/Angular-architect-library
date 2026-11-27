import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CheckCircleOutline, LoadingOutline } from '@ant-design/icons-angular/icons';
import { provideNzConfig } from 'ng-zorro-antd/core/config';
import { hu_HU, provideNzI18n } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import {
  DEFAULT_DS_CONFIG,
  DEFAULT_ERROR_MESSAGES,
  DS_CONFIG,
  DsConfig,
  DsOptions,
} from './ds-config';

/** A design system saját komponensei által használt ikonok. */
const DS_ICONS = [LoadingOutline, CheckCircleOutline];

/**
 * A design system egyetlen belépési pontja az alkalmazás konfigurációjában.
 *
 * Egy helyen állítja be az NG-Zorrót (téma, magyar nyelv, ikonok) és a saját beállításainkat,
 * így minden alkalmazás ugyanúgy néz ki, és ugyanazokat a hibaüzeneteket mutatja.
 *
 * @example
 * export const appConfig: ApplicationConfig = {
 *   providers: [provideDs({ primaryColor: '#0b5cad', icons: [HomeOutline] })],
 * };
 */
export function provideDs(options: DsOptions = {}): EnvironmentProviders {
  const { icons = [], errorMessages, ...rest } = options;
  const config: DsConfig = {
    ...DEFAULT_DS_CONFIG,
    ...rest,
    errorMessages: { ...DEFAULT_ERROR_MESSAGES, ...errorMessages },
  };

  return makeEnvironmentProviders([
    { provide: DS_CONFIG, useValue: config },
    provideNzConfig({ theme: { primaryColor: config.primaryColor } }),
    provideNzI18n(hu_HU),
    provideNzIcons([...DS_ICONS, ...icons]),
  ]);
}
