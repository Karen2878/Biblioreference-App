import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { firebaseAuthMessageEs } from '../utils/firebase-auth-messages';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false,
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);

  email = '';
  password = '';
  confirmPassword = '';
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
        message:
          'Debes elegir una contraseña (mínimo 6 caracteres) en el campo "Contraseña".',
        duration: 4500,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }
    if (this.password.length < 6) {
      const t = await this.toastCtrl.create({
        message: 'La contraseña debe tener al menos 6 caracteres.',
        duration: 3500,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }
    if (!this.confirmPassword) {
      const t = await this.toastCtrl.create({
        message:
          'Escribe de nuevo tu contraseña en "Confirmar contraseña" para comprobar que no hay errores al teclear.',
        duration: 5000,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }
    if (this.password !== this.confirmPassword) {
      const t = await this.toastCtrl.create({
        message:
          'Las contraseñas no coinciden. Revisa ambos campos o usa el ícono del ojo para compararlas.',
        duration: 4500,
        color: 'warning',
        position: 'top',
      });
      await t.present();
      return;
    }

    this.loading = true;
    try {
      await this.auth.register(email, this.password);
      await this.auth.waitUntilAuthReady();
      await this.router.navigateByUrl('/tabs/search', { replaceUrl: true });
      const ok = await this.toastCtrl.create({
        message: 'Cuenta creada. Bienvenida/o.',
        duration: 2500,
        color: 'success',
        position: 'top',
      });
      await ok.present();
    } catch (e: unknown) {
      const t = await this.toastCtrl.create({
        message: firebaseAuthMessageEs(e),
        duration: 8000,
        color: 'danger',
        position: 'top',
      });
      await t.present();
    } finally {
      this.loading = false;
    }
  }
}
