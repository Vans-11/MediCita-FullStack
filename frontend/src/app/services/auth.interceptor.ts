import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API } from './api';
import { AuthService } from './auth.service';

// Agrega las credenciales a cada petición hacia la API
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const conSesion = !!auth.token && req.url.startsWith(API) && !req.headers.has('Authorization');
  const peticion = conSesion ? req.clone({ setHeaders: { Authorization: `Basic ${auth.token}` } }) : req;
  return next(peticion).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && conSesion) auth.logout();
      return throwError(() => e);
    }),
  );
};
