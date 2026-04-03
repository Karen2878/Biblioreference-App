import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { finalize, map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { GoogleVolumeItem, SearchMode } from '../models/book.models';
import { AuthService } from '../services/auth.service';
import { GoogleBooksService } from '../services/google-books.service';
import { SavedReferencesService } from '../services/saved-references.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage {
  private readonly books = inject(GoogleBooksService);
  private readonly saved = inject(SavedReferencesService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  searchMode: SearchMode = 'titulo';
  queryText = '';
  languageCode = 'es';
  results: GoogleVolumeItem[] = [];
  loading = false;

  /** Email del usuario autenticado */
  userEmail$: Observable<string | null> = this.auth.user$.pipe(
    map(user => user?.email ?? null)
  );

  /** Modos de búsqueda */
  readonly modes: { value: SearchMode; label: string; hint: string }[] = [
    { value: 'fecha', label: 'Fecha', hint: 'Año o año-mes (ej. 2020 o 2021-03)' },
    { value: 'autor', label: 'Autor', hint: 'Nombre del autor' },
    { value: 'titulo', label: 'Título', hint: 'Título del libro' },
    { value: 'idioma', label: 'Idioma', hint: 'Código ISO del idioma (ej. es, en)' },
    { value: 'contenido', label: 'Contenido', hint: 'Texto libre en el volumen' },
    { value: 'keywords', label: 'Palabras clave', hint: 'Tema o subject' },
  ];

  get modeHint(): string {
    return this.modes.find(m => m.value === this.searchMode)?.hint ?? '';
  }

  onSearchModeChange(ev: Event): void {
    const value = (ev as CustomEvent<{ value?: SearchMode }>).detail?.value;
    if (value) this.searchMode = value;
  }

  trackById(_index: number, item: GoogleVolumeItem): string {
    return item.id;
  }

  /** Buscar libros */
  async search(): Promise<void> {
    if (this.loading) return;

    const query = this.queryText.trim();

    if (!query && this.searchMode !== 'idioma') {
      return this.showToast('Escribe un término de búsqueda.', 'warning');
    }

    if (this.searchMode === 'idioma' && !this.languageCode.trim()) {
      return this.showToast('Indica un código de idioma (ej. es, en).', 'warning');
    }

    this.loading = true;
    this.results = [];

    this.books
      .search(this.searchMode, query, this.languageCode)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: items => {
          this.results = [...items];

          if (!items.length) {
            this.showToast('No se encontraron resultados.', 'warning');
          }
        },
        error: err => {
          this.showToast(
            err?.message || 'Error consultando Google Books.',
            'danger',
            4000
          );
        },
      });
  }

  /** Guardar libro */
  async promptSave(volume: GoogleVolumeItem): Promise<void> {
    let themeInput = '';

    const alert = await this.alertCtrl.create({
      header: 'Guardar referencia',
      message: 'Introduce una etiqueta o temática para esta obra.',
      inputs: [
        {
          name: 'theme',
          type: 'text',
          placeholder: 'Ej. Historia, Física…',
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Guardar',
          role: 'confirm',
          handler: data => {
            themeInput = (data?.theme as string)?.trim();
            return !!themeInput;
          },
        },
      ],
    });

    await alert.present();
    const result = await alert.onDidDismiss();

    if (result.role === 'confirm' && themeInput) {
      try {
        await this.saved.saveFromVolume(volume, themeInput);

        await this.showToast(
          `"${volume.volumeInfo.title}" guardado correctamente.`,
          'success',
          1800
        );

        await this.router.navigate(['/saved']);
      } catch (error) {
        console.error('Error al guardar libro:', error);
        await this.showToast('No se pudo guardar la referencia.', 'danger');
      }
    }
  }

  /** Navegar a Guardados */
  goToSaved(): void {
    this.router.navigate(['/saved']);
  }

  /** Navegar a Nosotros */
  goToNosotros(): void {
    this.router.navigate(['/nosotros']);
  }

  /** Utilidad para mostrar toast */
  private async showToast(
    message: string,
    color: 'success' | 'warning' | 'danger',
    duration = 2200
  ): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration,
      color,
      position: 'top',
    });

    await toast.present();
  }
}