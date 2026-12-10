import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { Rol } from './models';

export const soloRol = (rol: Rol): CanActivateFn => () => {
  const sesion = inject(AuthService).sesion();
  return sesion?.rol === rol || inject(Router).createUrlTree(['/login']);
};
