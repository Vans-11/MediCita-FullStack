import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../services/admin.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Reportes } from '../../../services/models';

@Component({
  selector: 'app-reportes-admin',
  imports: [RouterLink],
  templateUrl: './reportes-admin.component.html',
  host: { class: 'pagina' },
})
export class ReportesAdminComponent {
  private api = inject(AdminService);
  aviso = signal('');
  error = signal('');
  datos = signal<Reportes | null>(null);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.reportes().subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }
}
