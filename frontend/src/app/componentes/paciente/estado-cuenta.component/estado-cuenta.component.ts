import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DecimalPipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { EstadoCuenta } from '../../../services/models';

@Component({
  selector: 'app-estado-cuenta',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './estado-cuenta.component.html',
  host: { class: 'pagina' },
})
export class EstadoCuentaComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  datos = signal<EstadoCuenta | null>(null);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.estadoCuenta().subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }
}
