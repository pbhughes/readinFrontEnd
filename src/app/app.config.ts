import { ApplicationConfig, APP_INITIALIZER, LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAuth0 } from '@auth0/auth0-angular';
import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { authInterceptor } from './interceptors/auth.interceptor';
import { ApiConfigService } from './services/api-config.service';

function initApiBase(config: ApiConfigService) {
  return () => config.init();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAuth0({
      domain: environment.auth0.domain,
      clientId: environment.auth0.clientId,
      authorizationParams: {
        redirect_uri: window.location.origin,
        audience: environment.auth0.audience,
        scope: 'openid profile email read:data phone roles',
      },
      cacheLocation: 'localstorage',
      useRefreshTokens: true,
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: initApiBase,
      deps: [ApiConfigService],
      multi: true,
    },
    {
      provide: LOCALE_ID,
      useFactory: () => navigator.language || 'en-US',
    },
  ],
};
