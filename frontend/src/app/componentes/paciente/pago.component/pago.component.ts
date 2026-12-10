import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { DecimalPipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Pagable } from '../../../services/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pago',
  imports: [FormsModule, DatePipe, DecimalPipe],
  templateUrl: './pago.component.html',
  host: { class: 'pagina' },
})
export class PagoComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  private router = inject(Router);
  id = input.required<string>();
  datos = signal<Pagable | null>(null);
  metodo = '';

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.datosPago(Number(this.id())).subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }

  pagar() {
    this.api.pagar(Number(this.id()), this.metodo).subscribe({
      next: () => this.router.navigate(['/paciente/citas'], { state: { aviso: 'Pago registrado. Tu cita está confirmada.' } }),
      error: this.fallo,
    });
  }
}
