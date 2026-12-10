import { HttpErrorResponse } from '@angular/common/http';

export const API = 'http://localhost:8081/api';

export function mensajeError(e: HttpErrorResponse): string {
  if (e.status === 0) return 'No se pudo conectar con el backend. ¿Está encendido en el puerto 8081?';
  return e.error?.mensaje ?? 'Ocurrió un error inesperado';
}
