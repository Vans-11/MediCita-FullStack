import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { DatosAtencion, RecetaFrecuente } from '../../../services/models';

@Component({
  selector: 'app-atender-medico',
  imports: [FormsModule, DatePipe],
  templateUrl: './atender-medico.component.html',
  host: { class: 'pagina' },
})
export class AtenderMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  private router = inject(Router);
  id = input.required<string>();
  datos = signal<DatosAtencion | null>(null);
  expediente = signal(false);
  accion = signal<'atender' | 'cancelar' | 'ausente' | null>(null);
  form = { diagnostico: '', tratamiento: '', observaciones: '' };
  private siguiente = 0;
  recetas = signal([this.nueva()]);

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  ngOnInit() {
    this.api.datosAtencion(Number(this.id())).subscribe({ next: (d) => this.datos.set(d), error: this.fallo });
  }

  agregar() {
    this.recetas.update((l) => [...l, this.nueva()]);
  }

  quitar(clave: number) {
    this.recetas.update((l) => l.filter((r) => r.clave !== clave));
  }

  usar(f: RecetaFrecuente) {
    const { medicamento, dosis, frecuencia, duracion } = f;
    this.recetas.update(([primera, ...resto]) => [{ ...primera, medicamento, dosis, frecuencia, duracion }, ...resto]);
  }

  pedir(accion: 'atender' | 'cancelar' | 'ausente') {
    this.accion.set(accion);
  }

  confirmar() {
    const accion = this.accion()!;
    this.accion.set(null);
    const id = Number(this.id());
    const recetas = this.recetas().map(({ medicamento, dosis, frecuencia, duracion }) => ({ medicamento, dosis, frecuencia, duracion }));
    const peticion = accion === 'atender' ? this.api.atender(id, { ...this.form, recetas }) : this.api[accion](id);
    const aviso = { atender: 'Atención registrada', cancelar: 'Cita cancelada', ausente: 'Se marcó como ausente' }[accion];
    peticion.subscribe({
      next: () => this.router.navigate(['/medico/citas'], { state: { aviso } }),
      error: this.fallo,
    });
  }

  private nueva() {
    return { clave: this.siguiente++, medicamento: '', dosis: '', frecuencia: '', duracion: '' };
  }
}
