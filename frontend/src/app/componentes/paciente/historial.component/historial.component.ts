import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Cita } from '../../../services/models';

@Component({
  selector: 'app-historial',
  imports: [RouterLink, DatePipe],
  templateUrl: './historial.component.html',
  host: { class: 'pagina' },
})
export class HistorialComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  atendidas = signal<Cita[]>([]);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.citas().subscribe({ next: (l) => this.atendidas.set(l.filter((c) => c.estado === 'ATENDIDA')), error: this.fallo });
  }
}
