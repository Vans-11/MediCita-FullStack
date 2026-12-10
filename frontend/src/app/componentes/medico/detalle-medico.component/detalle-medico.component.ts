import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Historial } from '../../../services/models';

@Component({
  selector: 'app-detalle-medico',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './detalle-medico.component.html',
  host: { class: 'pagina' },
})
export class DetalleMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  id = input.required<string>();
  h = signal<Historial | null>(null);
  confirmando = signal(false);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.historial(Number(this.id())).subscribe({ next: (h) => this.h.set(h), error: this.fallo });
  }

  guardar() {
    const h = this.h()!;
    this.confirmando.set(false);
    const datos = { diagnostico: h.diagnostico, tratamiento: h.tratamiento, observaciones: h.observaciones ?? '', recetas: h.recetas };
    this.api.corregir(h.id, datos).subscribe({
      next: () => {
        this.error.set('');
        this.aviso.set('Correcciones guardadas');
      },
      error: this.fallo,
    });
  }
}
