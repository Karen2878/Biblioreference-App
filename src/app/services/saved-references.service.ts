import { inject, Injectable } from '@angular/core';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { Observable, defer, from, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { FirebaseInitService } from './firebase-init.service';
import { AuthService } from './auth.service';
import { GoogleVolumeItem, SavedReference } from '../models/book.models';

@Injectable({
  providedIn: 'root',
})
export class SavedReferencesService {
  private readonly firebaseInit = inject(FirebaseInitService);
  private readonly auth = inject(AuthService);

  private readonly subcollectionName = 'savedReferences';

  private col(uid: string) {
    return collection(
      this.firebaseInit.firestore,
      'users',
      uid,
      this.subcollectionName
    );
  }

  watchAll(): Observable<SavedReference[]> {
    return defer(() => from(this.auth.waitUntilAuthReady())).pipe(
      switchMap(() => this.auth.user$),
      switchMap((user) => {
        if (!user) {
          return of([]);
        }
        return new Observable<SavedReference[]>((subscriber) => {
          const q = query(this.col(user.uid), orderBy('savedAt', 'desc'));
          const unsub = onSnapshot(
            q,
            (snap: QuerySnapshot<DocumentData>) => {
              const list: SavedReference[] = snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<SavedReference, 'id'>),
              }));
              subscriber.next(list);
            },
            (err) => subscriber.error(err)
          );
          return () => unsub();
        });
      })
    );
  }

  async saveFromVolume(volume: GoogleVolumeItem, theme: string): Promise<void> {
    await this.auth.waitUntilAuthReady();
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('Debes iniciar sesión para guardar referencias.');
    }
    const v = volume.volumeInfo;
    const thumb =
      v.imageLinks?.thumbnail ?? v.imageLinks?.smallThumbnail ?? null;
    const ref: Omit<SavedReference, 'id'> = {
      volumeId: volume.id,
      title: v.title ?? 'Sin título',
      authors: v.authors ?? [],
      thumbnail: thumb ? thumb.replace(/^http:/, 'https:') : null,
      publishedDate: v.publishedDate ?? null,
      publisher: v.publisher ?? null,
      previewLink: v.previewLink ?? null,
      infoLink: v.infoLink ?? null,
      theme: theme.trim(),
      savedAt: Date.now(),
    };
    await addDoc(this.col(user.uid), ref);
  }

  async remove(id: string): Promise<void> {
    await this.auth.waitUntilAuthReady();
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('Debes iniciar sesión.');
    }
    await deleteDoc(
      doc(
        this.firebaseInit.firestore,
        'users',
        user.uid,
        this.subcollectionName,
        id
      )
    );
  }
}
