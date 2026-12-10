import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API } from './api';
import { Registro, Rol, Sesion } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // sessionStorage: la sesión se borra al cerrar la pestaña
  readonly sesion = signal<Sesion | null>(JSON.parse(sessionStorage.getItem('sesion') ?? 'null'));
  token: string | null = sessionStorage.getItem('token');

  login(username: string, password: string): Observable<Sesion> {
    const token = this.codificar(username.trim().toLowerCase(), password);
    const headers = new HttpHeaders({ Authorization: `Basic ${token}` });
    return this.http.get<Sesion>(`${API}/auth/yo`, { headers }).pipe(tap((s) => this.guardar(token, s)));
  }

  registrar(datos: Registro) {
    return this.http.post<{ mensaje: string }>(`${API}/auth/registrar`, datos);
  }

  // Se usa cuando el usuario cambia su nombre de usuario o su contraseña
  actualizarCredenciales(username: string, password?: string) {
    const bytes = Uint8Array.from(atob(this.token ?? ''), (c) => c.charCodeAt(0));
    const anterior = new TextDecoder().decode(bytes);
    const clave = password || anterior.slice(anterior.indexOf(':') + 1);
    this.token = this.codificar(username, clave);
    sessionStorage.setItem('token', this.token);
    this.http.get<Sesion>(`${API}/auth/yo`).subscribe((s) => this.guardar(this.token!, s));
  }

  logout() {
    sessionStorage.clear();
    this.token = null;
    this.sesion.set(null);
    this.router.navigate(['/login']);
  }

  rutaDe(rol: Rol): string {
    return '/' + rol.toLowerCase();
  }

  private guardar(token: string, sesion: Sesion) {
    this.token = token;
    this.sesion.set(sesion);
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('sesion', JSON.stringify(sesion));
  }

  private codificar(usuario: string, clave: string): string {
    return btoa(String.fromCharCode(...new TextEncoder().encode(`${usuario}:${clave}`)));
  }
}
