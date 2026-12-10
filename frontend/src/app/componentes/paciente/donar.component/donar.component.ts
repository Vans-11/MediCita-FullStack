import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Medico } from '../../../services/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-donar',
  imports: [FormsModule],
  templateUrl: './donar.component.html',
  host: { class: 'pagina' },
})
export class DonarComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  private router = inject(Router);
  // llega como ?medico=ID desde "Mis Médicos de Confianza"
  medico = input<string>();
  medicos = signal<Medico[]>([]);
  idMedico: number | null = null;
  monto: number | null = null;
  metodoPago = '';
  mensaje = '';

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.medicos().subscribe({
      next: (l) => {
        this.idMedico = Number(this.medico()) || null;
        this.medicos.set(l);
      },
      error: this.fallo,
    });
  }

  donar() {
    const datos = { idMedico: this.idMedico!, monto: this.monto!, metodoPago: this.metodoPago, mensaje: this.mensaje };
    this.api.donar(datos).subscribe({
      next: () => this.router.navigate(['/paciente/estado-cuenta'], { state: { aviso: '¡Gracias por tu donación!' } }),
      error: this.fallo,
    });
  }
}
