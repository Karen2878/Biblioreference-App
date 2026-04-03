import { inject, Injectable } from '@angular/core';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { Observable } from 'rxjs';
import { shareReplay, map } from 'rxjs/operators';
import { FirebaseInitService } from './firebase-init.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly firebaseInit = inject(FirebaseInitService);

  /** Estado de sesión compartido (una sola suscripción a Firebase). */
  readonly user$: Observable<User | null>;

  /** 🔹 Observable del email del usuario */
  readonly userEmail$: Observable<string | null>;

  /** Se resuelve la primera vez que Firebase notifica el estado de auth (sesión restaurada o no). */
  private readonly authReady: Promise<void>;

  constructor() {
    this.authReady = new Promise<void>((resolve) => {
      let settled = false;
      const finish = (): void => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const unsub = onAuthStateChanged(this.firebaseInit.auth, () => {
        try {
          unsub();
        } catch {
          /* noop */
        }
        finish();
      });
      setTimeout(() => {
        try {
          unsub();
        } catch {
          /* noop */
        }
        finish();
      }, 8000);
    });

    this.user$ = new Observable<User | null>((subscriber) => {
      const unsub = onAuthStateChanged(
        this.firebaseInit.auth,
        (user) => subscriber.next(user),
        (err) => subscriber.error(err)
      );
      return () => unsub();
    }).pipe(shareReplay({ bufferSize: 1, refCount: true }));

    // 🔹 Creamos el Observable del email
    this.userEmail$ = this.user$.pipe(
      map((user) => user?.email ?? null),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  waitUntilAuthReady(): Promise<void> {
    return this.authReady;
  }

  get currentUser(): User | null {
    return this.firebaseInit.auth.currentUser;
  }

  register(email: string, password: string) {
    return createUserWithEmailAndPassword(
      this.firebaseInit.auth,
      email.trim(),
      password
    );
  }

  login(email: string, password: string) {
    return signInWithEmailAndPassword(
      this.firebaseInit.auth,
      email.trim(),
      password
    );
  }

  logout() {
    return signOut(this.firebaseInit.auth);
  }
}