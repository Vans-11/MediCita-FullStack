import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RouterLinkActive } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { paginaActual } from '../../../compartido/pagina';
import { LatidoComponent } from '../../../compartido/latido.component/latido.component';

@Component({
  selector: 'app-admin',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LatidoComponent],
  templateUrl: './admin.component.html',
  host: { class: 'pagina' },
})
export class AdminComponent {
  private auth = inject(AuthService);
  sesion = this.auth.sesion;
  // cada página usa su propia hoja de estilo (definida en las rutas)
  pagina = paginaActual();

  salir() {
    this.auth.logout();
  }
}
