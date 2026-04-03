// src/app/services/google-books.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, isDevMode } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { GoogleBooksResponse, GoogleVolumeItem, SearchMode } from '../models/book.models';

const API = 'https://www.googleapis.com/books/v1/volumes';

@Injectable({
  providedIn: 'root',
})
export class GoogleBooksService {
  private readonly http = inject(HttpClient);

  search(mode: SearchMode, text: string, languageCode?: string): Observable<GoogleVolumeItem[]> {
    const key = environment.googleBooksApiKey?.trim();
    if (!key) return throwError(() => new Error('Configura googleBooksApiKey en environment.ts'));

    const t = text?.trim() ?? '';
    let q = '';

    // Genera query según modo
    switch (mode) {
      case 'autor':
        q = t ? `inauthor:${t}` : '';
        break;
      case 'titulo':
        q = t ? `intitle:${t}` : '';
        break;
      case 'keywords':
        q = t ? `subject:${t}` : '';
        break;
      case 'contenido':
        q = t || 'books';
        break;
      case 'idioma':
        q = 'books'; // Para idioma no usamos texto
        break;
      case 'fecha':
        q = t || 'books';
        break;
      default:
        q = 'books';
    }

    let params = new HttpParams()
      .set('q', q)
      .set('maxResults', '10')
      .set('printType', 'books')
      .set('key', key);

    if (mode === 'idioma' && languageCode) params = params.set('langRestrict', languageCode);
    if (mode === 'fecha') params = params.set('orderBy', 'newest');

    if (isDevMode()) console.log('[GoogleBooksService] URL:', API, 'Params:', params.toString());

    return this.http.get<GoogleBooksResponse>(API, { params }).pipe(
      tap(res => isDevMode() && console.log('[Google Books API]', res)),
      map(res => (res.items ?? [])
        .filter(
          (it): it is GoogleVolumeItem => it != null && typeof it.id === 'string' && it.volumeInfo != null
        )
        .slice(0, 10))
    );
  }
}