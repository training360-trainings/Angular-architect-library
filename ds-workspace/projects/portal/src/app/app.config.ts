import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { HomeOutline } from '@ant-design/icons-angular/icons';
import { provideNzI18n, hu_HU } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // NG-Zorro: magyar nyelvű komponensszövegek (dátumválasztó, lapozó stb.)
    provideNzI18n(hu_HU),
    // Csak a használt ikonokat regisztráljuk, így azok kerülnek a bundle-be
    provideNzIcons([HomeOutline]),
  ],
};
