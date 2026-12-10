import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PulsoComponent } from '../../compartido/pulso.component/pulso.component';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { mensajeError } from '../../services/api';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, PulsoComponent],
  templateUrl: './login.component.html',
  host: { class: 'pagina' },
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  aviso: string = history.state?.aviso ?? '';
  error = signal('');
  enviando = signal(false);

  ingresar() {
    this.enviando.set(true);
    this.error.set('');
    this.auth.login(this.username, this.password).subscribe({
      next: (s) => this.router.navigate([this.auth.rutaDe(s.rol)]),
      error: (e) => {
        this.enviando.set(false);
        this.error.set(e.status === 401 ? 'Usuario o contraseña incorrectos (o cuenta inactiva)' : mensajeError(e));
      },
    });
  }
}
