import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Especialidad, Medico, Registro } from '../../../services/models';

@Component({
  selector: 'app-medicos-admin',
  imports: [FormsModule],
  templateUrl: './medicos-admin.component.html',
  host: { class: 'pagina' },
})
export class MedicosAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  medicos = signal<Medico[]>([]);
  especialidades = signal<Especialidad[]>([]);
  modal = signal(false);
  usuario: Registro = this.vacio();
  cmp = '';
  idEspecialidad: number | null = null;

  texto = signal('');
  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return this.medicos().filter((x) => `${x.nombre} ${x.dni} ${x.cmp} ${x.especialidad}`.toLowerCase().includes(t));
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.medicos().subscribe({ next: (d) => this.medicos.set(d), error: this.fallo });
  }

  abrir() {
    this.error.set('');
    this.api.especialidades().subscribe((l) => this.especialidades.set(l.filter((e) => e.estado === 'A')));
    this.modal.set(true);
  }

  crear() {
    this.api.crearMedico({ usuario: this.usuario, cmp: this.cmp, idEspecialidad: this.idEspecialidad! }).subscribe({
      next: (m) => {
        this.usuario = this.vacio();
        this.cmp = '';
        this.idEspecialidad = null;
        this.modal.set(false);
        this.error.set('');
        this.aviso.set(`Médico ${m.nombre} registrado`);
        this.cargar();
      },
      error: this.fallo,
    });
  }

  alternar(id: number) {
    this.api.alternarMedico(id).subscribe({ next: () => this.cargar(), error: this.fallo });
  }

  cancelarCitas(m: Medico) {
    if (!confirm(`¡Peligro! Se anularán todas las citas pendientes y reservadas de ${m.nombre}. ¿Deseas continuar?`)) return;
    this.api.cancelarCitas(m.id).subscribe({
      next: (r) => this.aviso.set(`Citas canceladas: ${r.cantidad}`),
      error: this.fallo,
    });
  }

  private vacio(): Registro {
    return { nombre: '', apellido: '', dni: '', email: '', telefono: '', username: '', password: '' };
  }
}
