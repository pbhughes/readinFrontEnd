import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  private _base: string = environment.apiUrlFallback;
  private _initialized = false;

  async init(): Promise<void> {
    if (this._initialized) return;
    try {
      const spec = await firstValueFrom(
        this.http.get<any>(environment.swaggerJsonUrl).pipe(timeout(5000))
      );
      const serverUrl = spec?.servers?.[0]?.url as string | undefined;
      if (serverUrl) {
        const resolved = new URL(serverUrl, environment.swaggerJsonUrl).toString();
        this._base = resolved.endsWith('/') ? resolved.slice(0, -1) : resolved;
      } else {
        const u = new URL(environment.swaggerJsonUrl);
        this._base = `${u.origin}/api`;
      }
    } catch {
      this._base = environment.apiUrlFallback;
    }
    this._initialized = true;
  }

  get base(): string { return this._base; }

  constructor(private http: HttpClient) {}
}
