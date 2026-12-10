import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Medico } from '../../../services/models';

@Component({
  selector: 'app-horarios-admin',
  imports: [FormsModule],
  templateUrl: './horarios-admin.component.html',
  host: { class: 'pagina' },
})
export class HorariosAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  medicos = signal<Medico[]>([]);
  idMedico = signal<number | null>(null);
  elegido = computed(() => this.medicos().find((m) => m.id === this.idMedico()));
  hoy = new Date().toLocaleDateString('en-CA'); // yyyy-MM-dd
  fechaInicio = '';
  fechaFin = '';
  horaInicio = '';
  horaFin = '';
  intervalo = 30;

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.medicos().subscribe({ next: (l) => this.medicos.set(l.filter((m) => m.estado === 'A')), error: this.fallo });
  }

  generar() {
    if (!this.idMedico() || !confirm('¿Seguro que deseas generar todos estos horarios?')) return;
    const { fechaInicio, fechaFin, horaInicio, horaFin, intervalo } = this;
    this.api.generarHorarios({ idMedico: this.idMedico(), fechaInicio, fechaFin, horaInicio, horaFin, intervalo }).subscribe({
      next: (r) => {
        this.error.set('');
        this.aviso.set(`Turnos creados: ${r.cantidad}`);
      },
      error: this.fallo,
    });
  }

  limpiar() {
    if (!confirm('¿Seguro que deseas ELIMINAR los horarios de fechas pasadas que nadie reservó?')) return;
    this.api.limpiarHorarios().subscribe({
      next: (r) => this.aviso.set(`Horarios eliminados: ${r.cantidad}`),
      error: this.fallo,
    });
  }
}
