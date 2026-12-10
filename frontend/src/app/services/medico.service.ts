import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API } from './api';
import { Ajustes, Atencion, Cita, DatosAtencion, Donacion, Especialidad, Historial, Horario, PacienteAtendido, ResumenMedico } from './models';

@Injectable({ providedIn: 'root' })
export class MedicoService {
  private http = inject(HttpClient);
  private url = `${API}/medico`;

  resumen() {
    return this.http.get<ResumenMedico>(`${this.url}/resumen`);
  }

  contacto(datos: { telefono: string; email: string }) {
    return this.http.put<void>(`${this.url}/contacto`, datos);
  }

  citas() {
    return this.http.get<Cita[]>(`${this.url}/citas`);
  }

  agenda() {
    return this.http.get<Cita[]>(`${this.url}/agenda`);
  }

  cancelar(id: number) {
    return this.http.patch<void>(`${this.url}/citas/${id}/cancelar`, {});
  }

  ausente(id: number) {
    return this.http.patch<void>(`${this.url}/citas/${id}/ausente`, {});
  }

  datosAtencion(id: number) {
    return this.http.get<DatosAtencion>(`${this.url}/citas/${id}/atencion`);
  }

  atender(id: number, datos: Atencion) {
    return this.http.post<void>(`${this.url}/citas/${id}/atencion`, datos);
  }

  turnosLibres() {
    return this.http.get<Horario[]>(`${this.url}/turnos-libres`);
  }

  pacientes() {
    return this.http.get<PacienteAtendido[]>(`${this.url}/pacientes`);
  }

  atenciones(id: number) {
    return this.http.get<Historial[]>(`${this.url}/pacientes/${id}/historiales`);
  }

  historial(id: number) {
    return this.http.get<Historial>(`${this.url}/historiales/${id}`);
  }

  corregir(id: number, datos: Atencion) {
    return this.http.put<void>(`${this.url}/historiales/${id}`, datos);
  }

  reconocimientos() {
    return this.http.get<Donacion[]>(`${this.url}/reconocimientos`);
  }

  ajustes() {
    return this.http.get<Ajustes>(`${this.url}/ajustes`);
  }

  guardarAjustes(datos: Ajustes) {
    return this.http.put<void>(`${this.url}/ajustes`, datos);
  }

  especialidades() {
    return this.http.get<Especialidad[]>(`${this.url}/especialidades`);
  }

}
