import { Injectable, signal } from '@angular/core';
import { AuthService as Auth0Service } from '@auth0/auth0-angular';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import { UserInfo } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UserService {
  readonly userInfo = signal<UserInfo | null>(null);
  readonly idTokenClaims = signal<Record<string, any> | null>(null);

  constructor(private auth0: Auth0Service, private api: ApiService) { }

  canWrite(): boolean {
    return this.userInfo()?.isAdmin === true;
  }

  async load(): Promise<void> {
    try {
      const info = await firstValueFrom(this.api.getUserInfo());
      this.userInfo.set(info);
    } catch {
      this.userInfo.set({ isAdmin: false, isViewer: true, permissions: [] });
    }

    try {
      const claims = await firstValueFrom(this.auth0.idTokenClaims$);
      this.idTokenClaims.set(claims as Record<string, any> | null);

      // Extract phone number from claims if available
      if (claims?.phone_number) {
        this.userInfo.update(info => {
          if (!info) return info;
          return {
            ...info,
            phone_number: claims.phone_number,
          };
        });
      }
    } catch {
      this.idTokenClaims.set(null);
    }
  }

  getProfileClaims(): [string, string][] {
    const source = this.idTokenClaims() ?? {};
    const keys = [
      'sub', 'name', 'given_name', 'family_name', 'middle_name', 'nickname',
      'preferred_username', 'profile', 'picture', 'website', 'email',
      'email_verified', 'gender', 'birthdate', 'zoneinfo', 'locale',
      'phone_number', 'phone_number_verified', 'address', 'updated_at',
    ];
    return keys
      .filter(k => source[k] !== undefined && source[k] !== null && source[k] !== '')
      .map(k => [k, typeof source[k] === 'object' ? JSON.stringify(source[k]) : String(source[k])]);
  }
}
