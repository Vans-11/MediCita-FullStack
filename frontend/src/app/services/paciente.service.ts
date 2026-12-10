import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API } from './api';
import { Cita, EstadoCuenta, Ficha, Historial, Horario, Medico, Pagable, ResumenPaciente } from './models';

@Injectable({ providedIn: 'root' })
export class PacienteService {
  private http = inject(HttpClient);
  private url = `${API}/paciente`;

  resumen() {
    return this.http.get<ResumenPaciente>(`${this.url}/resumen`);
  }

  guardarFicha(datos: Ficha) {
    return this.http.put<void>(`${this.url}/ficha`, datos);
  }

  horarios() {
    return this.http.get<Horario[]>(`${this.url}/horarios`);
  }

  citas() {
    return this.http.get<Cita[]>(`${this.url}/citas`);
  }

  reservar(idHorario: number, motivo: string) {
    return this.http.post<void>(`${this.url}/citas`, { idHorario, motivo });
  }

  cancelar(id: number) {
    return this.http.patch<void>(`${this.url}/citas/${id}/cancelar`, {});
  }

  datosPago(id: number) {
    return this.http.get<Pagable>(`${this.url}/citas/${id}/pago`);
  }

  pagar(id: number, metodoPago: string) {
    return this.http.post<void>(`${this.url}/citas/${id}/pago`, { metodoPago });
  }

  horariosParaReprogramar(id: number) {
    return this.http.get<Horario[]>(`${this.url}/citas/${id}/horarios`);
  }

  reprogramar(id: number, idHorario: number) {
    return this.http.put<void>(`${this.url}/citas/${id}/horario`, { idHorario });
  }

  historial(id: number) {
    return this.http.get<Historial>(`${this.url}/citas/${id}/historial`);
  }

  estadoCuenta() {
    return this.http.get<EstadoCuenta>(`${this.url}/estado-cuenta`);
  }

  medicos() {
    return this.http.get<Medico[]>(`${this.url}/medicos`);
  }

  donar(datos: { idMedico: number; monto: number; metodoPago: string; mensaje: string }) {
    return this.http.post<void>(`${this.url}/donaciones`, datos);
  }

}
