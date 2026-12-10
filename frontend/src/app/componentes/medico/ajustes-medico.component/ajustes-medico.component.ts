import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { Ajustes, Especialidad } from '../../../services/models';

@Component({
  selector: 'app-ajustes-medico',
  imports: [FormsModule, RouterLink],
  templateUrl: './ajustes-medico.component.html',
  host: { class: 'pagina' },
})
export class AjustesMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  private auth = inject(AuthService);
  a = signal<Ajustes | null>(null);
  especialidades = signal<Especialidad[]>([]);
  confirmando = signal(false);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.especialidades().subscribe({ next: (l) => this.especialidades.set(l), error: this.fallo });
    this.api.ajustes().subscribe({ next: (a) => this.a.set({ ...a, password: '' }), error: this.fallo });
  }

  guardar() {
    const a = this.a()!;
    this.confirmando.set(false);
    this.api.guardarAjustes(a).subscribe({
      next: () => {
        this.auth.actualizarCredenciales(a.username.trim().toLowerCase(), a.password);
        this.a.set({ ...a, password: '' });
        this.error.set('');
        this.aviso.set('Datos actualizados');
      },
      error: this.fallo,
    });
  }
}
