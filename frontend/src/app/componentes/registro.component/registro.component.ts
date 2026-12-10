import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PulsoComponent } from '../../compartido/pulso.component/pulso.component';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { mensajeError } from '../../services/api';
import { Registro } from '../../services/models';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink, PulsoComponent],
  templateUrl: './registro.component.html',
  host: { class: 'pagina' },
})
export class RegistroComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  datos: Registro = { nombre: '', apellido: '', dni: '', email: '', telefono: '', username: '', password: '' };
  error = signal('');

  registrar() {
    this.error.set('');
    this.auth.registrar(this.datos).subscribe({
      next: () => this.router.navigate(['/login'], { state: { aviso: 'Registro exitoso. Ya puedes iniciar sesión.' } }),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }
}
