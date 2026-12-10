import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DecimalPipe } from '@angular/common';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Donaciones } from '../../../services/models';

@Component({
  selector: 'app-donaciones-admin',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './donaciones-admin.component.html',
  host: { class: 'pagina' },
})
export class DonacionesAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  datos = signal<Donaciones | null>(null);

  texto = signal('');
  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return (this.datos()?.donaciones ?? []).filter((x) => `${x.donante} ${x.medico} ${x.metodoPago} ${x.mensaje}`.toLowerCase().includes(t));
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.donaciones().subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }
}
