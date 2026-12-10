import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DecimalPipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Cita } from '../../../services/models';

@Component({
  selector: 'app-pagos',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './pagos.component.html',
  host: { class: 'pagina' },
})
export class PagosComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  pendientes = signal<Cita[]>([]);
  monto = signal(0);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.citas().subscribe({
      next: (l) => {
        const pendientes = l.filter((c) => c.estado === 'PENDIENTE');
        this.pendientes.set(pendientes);
        // el precio lo define el backend
        if (pendientes.length) this.api.datosPago(pendientes[0].id).subscribe((d) => this.monto.set(d.monto));
      },
      error: this.fallo,
    });
  }
}
