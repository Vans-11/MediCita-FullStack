import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { PacienteAtendido } from '../../../services/models';

@Component({
  selector: 'app-historiales-medico',
  imports: [RouterLink],
  templateUrl: './historiales-medico.component.html',
  host: { class: 'pagina' },
})
export class HistorialesMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  sesion = inject(AuthService).sesion;
  pacientes = signal<PacienteAtendido[]>([]);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.pacientes().subscribe({ next: (l) => this.pacientes.set(l), error: this.fallo });
  }
}
