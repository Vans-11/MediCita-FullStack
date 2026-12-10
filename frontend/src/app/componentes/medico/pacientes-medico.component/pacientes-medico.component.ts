import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { PacienteAtendido } from '../../../services/models';

@Component({
  selector: 'app-pacientes-medico',
  imports: [DatePipe],
  templateUrl: './pacientes-medico.component.html',
  host: { class: 'pagina' },
})
export class PacientesMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  sesion = inject(AuthService).sesion;
  pacientes = signal<PacienteAtendido[]>([]);
  texto = signal('');
  orden = signal('mayor');
  ordenados = computed(() => {
    const t = this.texto().toLowerCase();
    const lista = this.pacientes().filter((p) => `${p.nombre} ${p.dni} ${p.sexo}`.toLowerCase().includes(t));
    const criterios: Record<string, (a: PacienteAtendido, b: PacienteAtendido) => number> = {
      mayor: (a, b) => b.totalAtenciones - a.totalAtenciones,
      menor: (a, b) => a.totalAtenciones - b.totalAtenciones,
      reciente: (a, b) => b.ultimaAtencion.localeCompare(a.ultimaAtencion),
      antigua: (a, b) => a.ultimaAtencion.localeCompare(b.ultimaAtencion),
    };
    return lista.sort(criterios[this.orden()]);
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.pacientes().subscribe({ next: (l) => this.pacientes.set(l), error: this.fallo });
  }
}
