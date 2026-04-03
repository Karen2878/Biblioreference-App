import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { firebaseAuthMessageEs } from '../utils/firebase-auth-messages';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);

  email = '';
  password = '';
  loading = false;

  async submit(): Promise<void> {
    const email = this.email.trim();
    if (!email) {
      const t = await this.toastCtrl.create({
        message: 'Escribe tu correo electrónico.',
        duration: 2800,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }

    if (!this.password) {
      const t = await this.toastCtrl.create({
        message: 'Escribe tu contraseña en el campo "Contraseña" (es obligatoria para entrar).',
        duration: 4000,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }

    this.loading = true;

    try {
      // Intento de login
      await this.auth.login(email, this.password);
      await this.auth.waitUntilAuthReady();

      // Redirigir al home después de login exitoso
      await this.router.navigate(['/home'], { replaceUrl: true });

    } catch (e: unknown) {
      const t = await this.toastCtrl.create({
        message: firebaseAuthMessageEs(e),
        duration: 6500,
        color: 'danger',
        position: 'top',
      });
      await t.present();
    } finally {
      this.loading = false;
    }
  }

  // Método opcional si tienes un botón "Registrarse"
  goToRegister() {
    this.router.navigate(['/register']);
  }
}