import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Cita } from '../../../services/models';

@Component({
  selector: 'app-citas-admin',
  imports: [RouterLink, DatePipe],
  templateUrl: './citas-admin.component.html',
  host: { class: 'pagina' },
})
export class CitasAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  citas = signal<Cita[]>([]);

  texto = signal('');
  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return this.citas().filter((x) => `${x.paciente} ${x.medico} ${x.especialidad} ${x.motivo} ${x.estado} ${x.fecha}`.toLowerCase().includes(t));
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.citas().subscribe({ next: (d) => this.citas.set(d), error: this.fallo });
  }
}
