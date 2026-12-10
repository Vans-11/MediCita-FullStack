import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Horario } from '../../../services/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reservar',
  imports: [FormsModule, DatePipe],
  templateUrl: './reservar.component.html',
  host: { class: 'pagina' },
})
export class ReservarComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  private router = inject(Router);
  horarios = signal<Horario[]>([]);
  motivos: Record<number, string> = {};
  texto = signal('');
  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return this.horarios().filter((h) =>
      `${h.especialidad} ${h.medico} ${h.fecha.split('-').reverse().join('/')}`.toLowerCase().includes(t),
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
    this.api.horarios().subscribe({ next: (l) => this.horarios.set(l), error: this.fallo });
  }

  reservar(idHorario: number) {
    this.api.reservar(idHorario, this.motivos[idHorario]).subscribe({
      next: () => this.router.navigate(['/paciente/citas'], { state: { aviso: 'Cita reservada. Falta realizar el pago.' } }),
      error: (e) => {
        this.fallo(e);
        this.cargar();
      },
    });
  }
}
