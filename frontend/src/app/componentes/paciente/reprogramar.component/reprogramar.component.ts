import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Horario } from '../../../services/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reprogramar',
  imports: [RouterLink, DatePipe],
  templateUrl: './reprogramar.component.html',
  host: { class: 'pagina' },
})
export class ReprogramarComponent {
  private api = inject(PacienteService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  private router = inject(Router);
  id = input.required<string>();
  horarios = signal<Horario[]>([]);
  cargado = signal(false);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.horariosParaReprogramar(Number(this.id())).subscribe({
      next: (l) => {
        this.horarios.set(l);
        this.cargado.set(true);
      },
      error: this.fallo,
    });
  }

  elegir(idHorario: number) {
    this.api.reprogramar(Number(this.id()), idHorario).subscribe({
      next: () => this.router.navigate(['/paciente/citas'], { state: { aviso: 'Cita reprogramada' } }),
      error: this.fallo,
    });
  }
}
