import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PulsoComponent } from '../../compartido/pulso.component/pulso.component';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, PulsoComponent],
  templateUrl: './inicio.component.html',
  host: { class: 'pagina' },
})
export class InicioComponent {

}
