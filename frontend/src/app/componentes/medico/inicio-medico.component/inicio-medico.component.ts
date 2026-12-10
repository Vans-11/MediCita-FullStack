import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { ResumenMedico } from '../../../services/models';

@Component({
  selector: 'app-inicio-medico',
  imports: [FormsModule, RouterLink],
  templateUrl: './inicio-medico.component.html',
  host: { class: 'pagina' },
})
export class InicioMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  sesion = inject(AuthService).sesion;
  datos = signal<ResumenMedico | null>(null);
  panel = signal(false);
  telefono = '';
  email = '';

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.resumen().subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }

  abrir() {
    this.telefono = this.datos()?.telefono ?? '';
    this.email = this.datos()?.email ?? '';
    this.panel.set(true);
  }

  guardar() {
    this.api.contacto({ telefono: this.telefono, email: this.email }).subscribe({
      next: () => {
        this.panel.set(false);
        this.error.set('');
        this.aviso.set('Datos actualizados');
        this.cargar();
      },
      error: this.fallo,
    });
  }
}
