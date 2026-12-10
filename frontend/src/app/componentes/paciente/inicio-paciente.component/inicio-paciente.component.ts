import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PacienteService } from '../../../services/paciente.service';
import { MedicoFrecuente } from '../../../services/models';

@Component({
  selector: 'app-inicio-paciente',
  imports: [RouterLink],
  templateUrl: './inicio-paciente.component.html',
  host: { class: 'pagina' },
})
export class InicioPacienteComponent {
  medicos = signal<MedicoFrecuente[]>([]);

  constructor() {
    inject(PacienteService).resumen().subscribe((r) => this.medicos.set(r.medicosFrecuentes));
  }
}
