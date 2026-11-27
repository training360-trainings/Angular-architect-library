import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import {
  HomeOutline,
  PlayCircleOutline,
  SettingOutline,
  SwapOutline,
  WarningOutline,
} from '@ant-design/icons-angular/icons';
import { provideDs } from '@cherryapp/ds/core';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // Design system: NG-Zorro téma, magyar nyelv, ikonok, hibaüzenetek – egy helyen
    provideDs({
      primaryColor: '#0b5cad',
      icons: [HomeOutline, WarningOutline, SwapOutline, SettingOutline, PlayCircleOutline],
    }),
  ],
};
