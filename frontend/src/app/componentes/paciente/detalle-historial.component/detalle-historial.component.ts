import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Historial } from '../../../services/models';

@Component({
  selector: 'app-detalle-historial',
  imports: [RouterLink, DatePipe],
  templateUrl: './detalle-historial.component.html',
  host: { class: 'pagina' },
})
export class DetalleHistorialComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  id = input.required<string>();
  h = signal<Historial | null>(null);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.historial(Number(this.id())).subscribe({ next: (h) => this.h.set(h), error: this.fallo });
  }
}
