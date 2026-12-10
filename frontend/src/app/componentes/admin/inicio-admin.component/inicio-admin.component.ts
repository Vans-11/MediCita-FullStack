import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { ResumenAdmin } from '../../../services/models';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-inicio-admin',
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './inicio-admin.component.html',
  host: { class: 'pagina' },
})
export class InicioAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  private auth = inject(AuthService);
  sesion = this.auth.sesion;
  datos = signal<ResumenAdmin | null>(null);
  panel = signal(false);
  nueva = '';
  confirmar = '';

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.resumen().subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }

  cambiar() {
    if (this.nueva !== this.confirmar) {
      this.error.set('Las contraseñas no coinciden');
      return;
    }
    this.api.cambiarPassword(this.nueva).subscribe({
      next: () => {
        this.auth.actualizarCredenciales(this.sesion()!.username, this.nueva);
        this.nueva = this.confirmar = '';
        this.panel.set(false);
        this.error.set('');
        this.aviso.set('Contraseña actualizada');
      },
      error: this.fallo,
    });
  }
}
