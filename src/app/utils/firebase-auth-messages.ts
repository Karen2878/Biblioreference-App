/** Mensajes en español para códigos de error de Firebase Auth (modular SDK). */
export function firebaseAuthMessageEs(e: unknown): string {
  const code =
    e !== null &&
    typeof e === 'object' &&
    'code' in e &&
    typeof (e as { code: unknown }).code === 'string'
      ? (e as { code: string }).code
      : '';

  const map: Record<string, string> = {
    'auth/email-already-in-use':
      'Este correo ya está registrado. Inicia sesión o usa otro correo.',
    'auth/invalid-email': 'El correo electrónico no tiene un formato válido.',
    'auth/weak-password':
      'La contraseña es demasiado débil. Usa al menos 6 caracteres.',
    'auth/operation-not-allowed':
      'El inicio de sesión con correo y contraseña no está activado. En Firebase Console → Authentication → Sign-in method, activa "Correo electrónico/contraseña".',
    'auth/network-request-failed':
      'No hay conexión o el servicio no responde. Comprueba Internet.',
    'auth/too-many-requests':
      'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    'auth/internal-error':
      'Error interno del servicio. Revisa el proyecto y la clave de Firebase.',
    'auth/invalid-api-key':
      'La clave de API de Firebase no es válida para este dominio.',
    'auth/app-not-authorized':
      'Esta aplicación no está autorizada. Revisa la configuración en Firebase.',
    'auth/invalid-credential':
      'Correo o contraseña incorrectos. Si acabas de crear la cuenta, comprueba que escribiste bien la contraseña.',
    'auth/user-not-found':
      'No existe una cuenta con este correo. ¿Quieres registrarte?',
    'auth/wrong-password': 'Contraseña incorrecta.',
    'auth/invalid-login-credentials':
      'Correo o contraseña incorrectos. Comprueba mayúsculas y el teclado.',
    'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
    'auth/missing-email': 'Falta el correo electrónico.',
    'auth/missing-password': 'Debes escribir tu contraseña.',
    'auth/unauthorized-domain':
      'Este dominio no está autorizado. En Firebase Console → Authentication → Settings → Authorized domains, añade localhost o el dominio donde sirves la app.',
    'auth/configuration-not-found':
      'Authentication no está activo en el proyecto de Firebase. En https://console.firebase.google.com abre el proyecto → menú Authentication → si aparece "Comenzar", haz clic y activa el servicio. Luego en Google Cloud Console → APIs y servicios → Biblioteca, busca e activa "Identity Toolkit API". Espera unos minutos y recarga la página.',
  };

  if (code && map[code]) {
    return map[code];
  }
  if (code) {
    return `No se pudo completar la operación. Código: ${code}`;
  }
  return 'No se pudo completar la operación. Comprueba tu conexión e inténtalo de nuevo.';
}
