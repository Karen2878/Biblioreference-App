import { Component, inject, isDevMode, OnInit } from '@angular/core';
import { AuthService } from './services/auth.service';
import { FirebaseInitService } from './services/firebase-init.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  /** Inicialización Firebase y auth al arrancar la app */
  private readonly _firebaseInit = inject(FirebaseInitService);
  private readonly _auth = inject(AuthService);

  ngOnInit(): void {
    if (isDevMode()) {
      console.info(
        '[BiblioReference] App cargada. Si la pantalla queda en blanco, revisa la pestaña Red (main.js) y errores en rojo.'
      );
    }
  }
}
