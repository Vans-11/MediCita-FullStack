import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Historial } from '../../../services/models';

@Component({
  selector: 'app-atenciones-medico',
  imports: [RouterLink, DatePipe],
  templateUrl: './atenciones-medico.component.html',
  host: { class: 'pagina' },
})
export class AtencionesMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  id = input.required<string>();
  atenciones = signal<Historial[]>([]);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.atenciones(Number(this.id())).subscribe({ next: (l) => this.atenciones.set(l), error: this.fallo });
  }
}
