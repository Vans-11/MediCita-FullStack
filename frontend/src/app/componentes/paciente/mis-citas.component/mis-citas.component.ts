import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Cita } from '../../../services/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-mis-citas',
  imports: [RouterLink, DatePipe],
  templateUrl: './mis-citas.component.html',
  host: { class: 'pagina' },
})
export class MisCitasComponent {
  private api = inject(PacienteService);
  private router = inject(Router);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  readonly estados: Record<string, { texto: string; clase: string }> = {
    PENDIENTE: { texto: 'Por Pagar', clase: 'mc-badge-pend' },
    RESERVA: { texto: 'Confirmada', clase: 'mc-badge-res' },
    ATENDIDA: { texto: 'Atendida', clase: 'mc-badge-aten' },
    CANCELADA: { texto: 'Cancelada', clase: 'mc-badge-canc' },
    AUSENTE: { texto: 'No asistió', clase: 'mc-badge-canc' },
  };
  citas = signal<Cita[]>([]);
  texto = signal('');
  filtradas = computed(() => {
    const t = this.texto().toLowerCase();
    return this.citas().filter((c) =>
      `${c.especialidad} ${c.medico} ${this.estados[c.estado].texto} ${c.fecha.split('-').reverse().join('/')}`.toLowerCase().includes(t),
    );
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.citas().subscribe({ next: (l) => this.citas.set(l), error: this.fallo });
  }

  cancelar(id: number) {
    if (!confirm('¿Seguro que deseas cancelar esta cita pendiente?')) return;
    this.api.cancelar(id).subscribe({
      // se vuelve a la misma vista para refrescar también las tarjetas de arriba
      next: () => this.router.navigate(['/paciente/citas'], { queryParams: { t: Date.now() } }).then(() => this.cargar()),
      error: this.fallo,
    });
  }
}
