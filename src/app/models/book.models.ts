export type SearchMode =
  | 'fecha'
  | 'autor'
  | 'titulo'
  | 'idioma'
  | 'contenido'
  | 'keywords';

export interface GoogleVolumeInfo {
  title?: string;
  authors?: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  imageLinks?: { thumbnail?: string; smallThumbnail?: string };
  previewLink?: string;
  infoLink?: string;
  language?: string;
}

export interface GoogleVolumeItem {
  id: string;
  volumeInfo: GoogleVolumeInfo;
}

export interface GoogleBooksResponse {
  items?: GoogleVolumeItem[];
  totalItems?: number;
}

export interface SavedReference {
  id?: string;
  volumeId: string;
  title: string;
  authors: string[];
  thumbnail: string | null;
  publishedDate: string | null;
  publisher: string | null;
  previewLink: string | null;
  infoLink: string | null;
  /** Etiqueta o temática elegida por el usuario */
  theme: string;
  savedAt: number;
}
