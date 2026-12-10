import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DecimalPipe } from '@angular/common';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Finanzas } from '../../../services/models';

@Component({
  selector: 'app-finanzas-admin',
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe],
  templateUrl: './finanzas-admin.component.html',
  host: { class: 'pagina' },
})
export class FinanzasAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  datos = signal<Finanzas | null>(null);
  inicio = '';
  fin = '';

  texto = signal('');
  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return (this.datos()?.pagos ?? []).filter((x) => `${x.paciente} ${x.metodoPago} ${x.fecha}`.toLowerCase().includes(t));
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.finanzas(this.inicio, this.fin).subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }

  limpiar() {
    this.inicio = this.fin = '';
    this.cargar();
  }
}
