import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DecimalPipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Donacion } from '../../../services/models';

@Component({
  selector: 'app-reconocimientos-medico',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './reconocimientos-medico.component.html',
  host: { class: 'pagina' },
})
export class ReconocimientosMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  lista = signal<Donacion[]>([]);
  total = computed(() => this.lista().reduce((suma, d) => suma + d.monto, 0));

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.api.reconocimientos().subscribe({ next: (l) => this.lista.set(l), error: this.fallo });
  }
}
