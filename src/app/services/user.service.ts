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
      const claims = await firstValueFrom(this.auth0.idTokenClaims$);
      this.idTokenClaims.set(claims as Record<string, any> | null);

      // Extract admin status and other info from Auth0 claims
      const claimsObj = claims as Record<string, any> | null | undefined;
      const isAdmin = this.isAdminFromClaims(claimsObj);

      this.userInfo.set({
        sub: claimsObj?.['sub'],
        email: claimsObj?.['email'],
        name: claimsObj?.['name'],
        phone_number: claimsObj?.['phone_number'],
        permissions: claimsObj?.['permissions'] || [],
        isAdmin,
        isViewer: !isAdmin,
      });
    } catch (err) {
      this.idTokenClaims.set(null);
      this.userInfo.set({ isAdmin: false, isViewer: true, permissions: [] });
    }
  }

  private isAdminFromClaims(claims: Record<string, any> | null | undefined): boolean {
    if (!claims) return false;
    // Check for custom claim
    if (claims['https://readintracker/admin'] === true) return true;
    // Check for admin in roles array
    if (Array.isArray(claims['roles']) && claims['roles'].includes('admin')) return true;
    // Check for direct admin claim
    if (claims['admin'] === true) return true;
    return false;
  }

  getRoles(): string[] {
    const claims = this.idTokenClaims();
    if (!claims) return [];
    const roles = claims['roles'];
    return Array.isArray(roles) ? roles : [];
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
