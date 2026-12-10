import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Paciente } from '../../../services/models';

@Component({
  selector: 'app-pacientes-admin',
  imports: [RouterLink],
  templateUrl: './pacientes-admin.component.html',
  host: { class: 'pagina' },
})
export class PacientesAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  pacientes = signal<Paciente[]>([]);

  texto = signal('');
  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return this.pacientes().filter((x) => `${x.nombre} ${x.dni} ${x.email} ${x.telefono} ${x.direccion}`.toLowerCase().includes(t));
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.pacientes().subscribe({ next: (d) => this.pacientes.set(d), error: this.fallo });
  }

  alternar(id: number) {
    this.api.alternarPaciente(id).subscribe({ next: () => this.cargar(), error: this.fallo });
  }
}
