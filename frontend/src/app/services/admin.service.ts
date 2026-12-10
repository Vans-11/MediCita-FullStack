import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API } from './api';
import { Cita, Donaciones, Especialidad, Finanzas, Medico, Paciente, Registro, Reportes, ResumenAdmin } from './models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private url = `${API}/admin`;

  resumen() {
    return this.http.get<ResumenAdmin>(`${this.url}/resumen`);
  }

  cambiarPassword(password: string) {
    return this.http.put<void>(`${this.url}/password`, { password });
  }

  citas() {
    return this.http.get<Cita[]>(`${this.url}/citas`);
  }

  donaciones() {
    return this.http.get<Donaciones>(`${this.url}/donaciones`);
  }

  finanzas(inicio: string, fin: string) {
    return this.http.get<Finanzas>(`${this.url}/finanzas`, { params: inicio && fin ? { inicio, fin } : {} });
  }

  especialidades() {
    return this.http.get<Especialidad[]>(`${this.url}/especialidades`);
  }

  crearEspecialidad(nombre: string) {
    return this.http.post<Especialidad>(`${this.url}/especialidades`, { nombre });
  }

  alternarEspecialidad(id: number) {
    return this.http.patch<void>(`${this.url}/especialidades/${id}/estado`, {});
  }

  medicos() {
    return this.http.get<Medico[]>(`${this.url}/medicos`);
  }

  crearMedico(datos: { usuario: Registro; cmp: string; idEspecialidad: number }) {
    return this.http.post<Medico>(`${this.url}/medicos`, datos);
  }

  alternarMedico(id: number) {
    return this.http.patch<void>(`${this.url}/medicos/${id}/estado`, {});
  }

  cancelarCitas(id: number) {
    return this.http.post<{ cantidad: number }>(`${this.url}/medicos/${id}/cancelar-citas`, {});
  }

  pacientes() {
    return this.http.get<Paciente[]>(`${this.url}/pacientes`);
  }

  alternarPaciente(id: number) {
    return this.http.patch<void>(`${this.url}/pacientes/${id}/estado`, {});
  }

  generarHorarios(datos: object) {
    return this.http.post<{ cantidad: number }>(`${this.url}/horarios`, datos);
  }

  limpiarHorarios() {
    return this.http.delete<{ cantidad: number }>(`${this.url}/horarios/vencidos`);
  }

  reportes() {
    return this.http.get<Reportes>(`${this.url}/reportes`);
  }

}
