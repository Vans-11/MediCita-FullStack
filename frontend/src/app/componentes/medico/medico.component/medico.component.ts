import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RouterLinkActive } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { paginaActual } from '../../../compartido/pagina';
import { LatidoComponent } from '../../../compartido/latido.component/latido.component';

@Component({
  selector: 'app-medico',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LatidoComponent],
  templateUrl: './medico.component.html',
  host: { class: 'pagina' },
})
export class MedicoComponent {
  private auth = inject(AuthService);
  sesion = this.auth.sesion;
  pagina = paginaActual();

  salir() {
    this.auth.logout();
  }
}
