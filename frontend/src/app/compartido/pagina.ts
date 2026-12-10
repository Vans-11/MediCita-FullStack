import { inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

/** Clase CSS de la página que se está mostrando dentro del menú lateral */
export function paginaActual() {
  const router = inject(Router);
  const ruta = inject(ActivatedRoute);
  return toSignal(
    router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => (ruta.snapshot.firstChild?.data['css'] as string) ?? ''),
    ),
    { initialValue: '' },
  );
}
