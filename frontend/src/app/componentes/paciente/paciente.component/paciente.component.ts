import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RouterLinkActive } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { DatePipe } from '@angular/common';
import { PacienteService } from '../../../services/paciente.service';
import { mensajeError } from '../../../services/api';
import { AuthService } from '../../../services/auth.service';
import { Ficha, ResumenPaciente } from '../../../services/models';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, startWith } from 'rxjs';
import { LatidoComponent } from '../../../compartido/latido.component/latido.component';

@Component({
  selector: 'app-paciente',
  imports: [FormsModule, RouterLink, RouterLinkActive, RouterOutlet, DatePipe, LatidoComponent],
  templateUrl: './paciente.component.html',
  host: { class: 'pagina' },
})
export class PacienteComponent {
  private api = inject(PacienteService);
  private auth = inject(AuthService);
  sesion = this.auth.sesion;
  resumen = signal<ResumenPaciente | null>(null);
  modal = signal(false);
  error = signal('');
  ficha: Ficha = { fechaNacimiento: '', sexo: '', direccion: '' };
  ayer = new Date(Date.now() - 86400000).toLocaleDateString('en-CA');

  constructor() {
    // las tarjetas de arriba se actualizan cada vez que se cambia de vista
    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd), startWith(null), takeUntilDestroyed())
      .subscribe(() => this.cargar());
  }

  cargar() {
    this.api.resumen().subscribe({
      next: (r) => {
        this.resumen.set(r);
        if (!r.ficha) this.abrirFicha();
      },
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  abrirFicha() {
    const f = this.resumen()?.ficha;
    if (f) this.ficha = { ...f };
    this.modal.set(true);
  }

  guardarFicha() {
    this.api.guardarFicha(this.ficha).subscribe({
      next: () => {
        this.error.set('');
        this.modal.set(false);
        this.cargar();
      },
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  salir() {
    this.auth.logout();
  }
}
