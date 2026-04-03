import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-nosotros',
  templateUrl: './nosotros.page.html',
  styleUrls: ['./nosotros.page.scss'],
  standalone: false,
})
export class NosotrosPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Ir al Home */
  goHome(): void {
    this.router.navigateByUrl('/home');
  }

  /** Cerrar sesión */
  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}