import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Especialidad } from '../../../services/models';

@Component({
  selector: 'app-especialidades-admin',
  imports: [FormsModule],
  templateUrl: './especialidades-admin.component.html',
  host: { class: 'pagina' },
})
export class EspecialidadesAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  lista = signal<Especialidad[]>([]);
  modal = signal(false);
  nombre = '';

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.especialidades().subscribe({ next: (d) => this.lista.set(d), error: this.fallo });
  }

  alternar(id: number) {
    this.api.alternarEspecialidad(id).subscribe({ next: () => this.cargar(), error: this.fallo });
  }

  crear() {
    this.api.crearEspecialidad(this.nombre).subscribe({
      next: (e) => {
        this.nombre = '';
        this.modal.set(false);
        this.error.set('');
        this.aviso.set(`Especialidad ${e.nombre} registrada`);
        this.cargar();
      },
      error: this.fallo,
    });
  }
}
