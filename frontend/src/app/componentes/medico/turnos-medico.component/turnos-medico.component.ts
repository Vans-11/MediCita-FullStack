import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Horario } from '../../../services/models';

@Component({
  selector: 'app-turnos-medico',
  imports: [DatePipe],
  templateUrl: './turnos-medico.component.html',
  host: { class: 'pagina' },
})
export class TurnosMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  turnos = signal<Horario[]>([]);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.turnosLibres().subscribe({ next: (l) => this.turnos.set(l), error: this.fallo });
  }
}
