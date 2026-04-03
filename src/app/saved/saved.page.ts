import { Component, inject, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { SavedReference } from '../models/book.models';
import { AuthService } from '../services/auth.service';
import { SavedReferencesService } from '../services/saved-references.service';
import { firestoreErrorMessageEs } from '../utils/firestore-messages';

@Component({
  selector: 'app-saved',
  templateUrl: './saved.page.html',
  styleUrls: ['./saved.page.scss'],
})
export class SavedPage implements OnDestroy {
  private readonly saved = inject(SavedReferencesService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  all: SavedReference[] = [];
  filtered: SavedReference[] = [];
  themeFilter = '';
  themes: string[] = [];
  loading = true;

  private sub?: Subscription;

  /**
   * 🔥 Se ejecuta cada vez que entras a la página
   */
  ionViewWillEnter(): void {
    this.loadSavedBooks();
  }

  /**
   * Botón Home
   */
  goHome(): void {
    this.router.navigateByUrl('/home');
  }

  /**
   * Cargar referencias guardadas
   */
  private loadSavedBooks(): void {
    this.sub?.unsubscribe();
    this.loading = true;

    this.sub = this.saved
      .watchAll()
      .pipe(
        tap(() => {
          this.loading = false;
        }),
        map((list) => {
          const themes = new Set<string>();

          list.forEach((r) => {
            if (r.theme?.trim()) {
              themes.add(r.theme.trim());
            }
          });

          this.themes = Array.from(themes).sort((a, b) =>
            a.localeCompare(b, 'es')
          );

          return list;
        })
      )
      .subscribe({
        next: (list) => {
          this.all = list;
          this.applyFilter();
        },
        error: async (err: unknown) => {
          this.loading = false;

          const t = await this.toastCtrl.create({
            message: firestoreErrorMessageEs(err),
            duration: 7000,
            color: 'danger',
            position: 'top',
          });

          await t.present();
        },
      });
  }

  /**
   * Cerrar sesión
   */
  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  /**
   * Filtrar por temática
   */
  applyFilter(): void {
    const f = this.themeFilter.trim().toLowerCase();

    if (!f) {
      this.filtered = [...this.all];
      return;
    }

    this.filtered = this.all.filter(
      (r) => (r.theme || '').toLowerCase() === f
    );
  }

  /**
   * Confirmar eliminación
   */
  async confirmDelete(ref: SavedReference): Promise<void> {
    if (!ref.id) return;

    const alert = await this.alertCtrl.create({
      header: 'Eliminar referencia',
      message: '¿Quitar esta referencia de tu biblioteca?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            try {
              await this.saved.remove(ref.id!);

              const t = await this.toastCtrl.create({
                message: 'Referencia eliminada.',
                duration: 2000,
                color: 'success',
                position: 'top',
              });

              await t.present();
            } catch {
              const err = await this.toastCtrl.create({
                message: 'No se pudo eliminar.',
                duration: 2500,
                color: 'danger',
                position: 'top',
              });

              await err.present();
            }
          },
        },
      ],
    });

    await alert.present();
  }

  /**
   * Evitar fugas de memoria
   */
  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}