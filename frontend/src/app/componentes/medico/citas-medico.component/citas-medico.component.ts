import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MedicoService } from '../../../services/medico.service';
import { mensajeError } from '../../../services/api';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { Cita } from '../../../services/models';

@Component({
  selector: 'app-citas-medico',
  imports: [RouterLink, DatePipe],
  templateUrl: './citas-medico.component.html',
  host: { class: 'pagina' },
})
export class CitasMedicoComponent {
  private api = inject(MedicoService);
  aviso = signal<string>(history.state?.aviso ?? '');
  error = signal('');
  sesion = inject(AuthService).sesion;
  citas = signal<Cita[]>([]);
  accion = signal<{ tipo: 'ausente' | 'cancelar'; id: number } | null>(null);
  sinPago = signal(false);

  texto = signal('');
  estado = signal('');
  orden = signal('recientes');
  filtradas = computed(() => {
    const t = this.texto().toLowerCase();
    const lista = this.citas().filter(
      (c) => (!this.estado() || c.estado === this.estado()) && `${c.paciente} ${c.motivo} ${c.estado}`.toLowerCase().includes(t),
    );
    // el backend las envía de la más antigua a la más reciente
    return this.orden() === 'recientes' ? lista.reverse() : lista;
  });

  private fallo = (e: HttpErrorResponse) => {
    this.aviso.set('');
    this.error.set(mensajeError(e));
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.api.citas().subscribe({ next: (l) => this.citas.set(l), error: this.fallo });
  }

  pedir(tipo: 'ausente' | 'cancelar', id: number) {
    this.accion.set({ tipo, id });
  }

  confirmar() {
    const { tipo, id } = this.accion()!;
    this.accion.set(null);
    this.api[tipo](id).subscribe({ next: () => this.cargar(), error: this.fallo });
  }
}
