import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideDs } from '@cherryapp/ds/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Másik alkalmazás, másik márkaszín – ugyanaz a design system
    provideDs({ primaryColor: '#2e7d32' }),
  ],
};
