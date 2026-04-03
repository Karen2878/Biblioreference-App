/** Mensajes en español para errores de Firestore. */
export function firestoreErrorMessageEs(e: unknown): string {
  const code =
    e !== null &&
    typeof e === 'object' &&
    'code' in e &&
    typeof (e as { code: unknown }).code === 'string'
      ? (e as { code: string }).code
      : '';

  if (code === 'permission-denied') {
    return 'No tienes permiso para leer o guardar datos. En Firebase Console → Firestore → Reglas, publica reglas que permitan a usuarios autenticados escribir en users/{userId}/savedReferences.';
  }
  if (code === 'unavailable' || code === 'deadline-exceeded') {
    return 'El servicio de datos no está disponible. Comprueba tu conexión a Internet e inténtalo de nuevo.';
  }
  if (code === 'failed-precondition') {
    return 'Falta crear la base de datos Firestore o un índice requerido. Revisa la consola de Firebase.';
  }
  if (code) {
    return `Error al sincronizar datos (${code}).`;
  }
  return 'No se pudieron cargar los datos. Comprueba tu conexión y la configuración de Firestore.';
}
