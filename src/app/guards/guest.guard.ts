import { inject, Injectable } from '@angular/core';
import {
  CanActivate,
  Router,
  UrlTree,
} from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class GuestGuard implements CanActivate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async canActivate(): Promise<boolean | UrlTree> {
    await this.auth.waitUntilAuthReady();
    const user = this.auth.currentUser;
    return user ? this.router.createUrlTree(['/tabs/search']) : true;
  }
}
