import { registerLocaleData } from '@angular/common';
import localeHu from '@angular/common/locales/hu';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import {
  DashboardOutline,
  HomeOutline,
  PlayCircleOutline,
  ReloadOutline,
  SettingOutline,
  SwapOutline,
  WarningOutline,
} from '@ant-design/icons-angular/icons';
import { provideDs } from '@cherryapp/ds/core';
import { provideLineDirectory } from '@cherryapp/ds/lines';

import { routes } from './app.routes';

// Magyar szám- és dátumformátum a pipe-okhoz (pl. 1,3% és 1 250)
registerLocaleData(localeHu);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'hu' },
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // Design system: NG-Zorro téma, magyar nyelv, ikonok, hibaüzenetek – egy helyen
    provideDs({
      primaryColor: '#0b5cad',
      icons: [
        HomeOutline,
        DashboardOutline,
        WarningOutline,
        SwapOutline,
        SettingOutline,
        PlayCircleOutline,
        ReloadOutline,
      ],
    }),
    // Közös service saját végponttal (itt: statikus JSON a public/data mappából)
    provideLineDirectory({ url: 'data/lines.json', refreshMs: 30_000 }),
  ],
};
