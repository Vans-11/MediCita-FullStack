export type Rol = 'ADMIN' | 'MEDICO' | 'PACIENTE';

export interface Sesion { id: number; nombre: string; apellido: string; username: string; rol: Rol; especialidad: string | null; }
export interface Registro { nombre: string; apellido: string; dni: string; email: string; telefono: string; username: string; password: string; }
export interface Cita {
  id: number; paciente: string; idPaciente: number; medico: string; idUsuarioMedico: number; especialidad: string;
  fecha: string; horaInicio: string; horaFin: string; motivo: string; estado: string;
}
export interface Horario { id: number; medico: string; especialidad: string; fecha: string; horaInicio: string; horaFin: string; }
export interface Medico { id: number; idUsuario: number; nombre: string; dni: string; cmp: string; especialidad: string; email: string; estado: string; }
export interface Paciente { id: number; nombre: string; dni: string; email: string; telefono: string; sexo: string; direccion: string; estado: string; }
export interface Especialidad { id: number; nombre: string; estado: string; }
export interface Pago { id: number; paciente: string; monto: number; metodoPago: string; fecha: string; }
export interface Finanzas { total: number; pagos: Pago[]; }
export interface Donacion { id: number; donante: string; medico: string; monto: number; metodoPago: string; fecha: string; mensaje: string; }
export interface Donaciones { total: number; donaciones: Donacion[]; }
export interface ResumenAdmin { pacientes: number; medicos: number; especialidades: number; ingresos: number; }
export interface Ranking { nombre: string; valor: string; }
export interface Reportes { especialidades: Ranking[]; medicos: Ranking[]; donaciones: Ranking[]; medicamentos: Ranking[]; }
export interface ResumenMedico { citasPorAtender: number; atendidasMes: number; turnosLibres: number; reconocimientos: number; telefono: string; email: string; }
export interface Receta { id?: number; medicamento: string; dosis: string; frecuencia: string; duracion: string; }
export interface RecetaFrecuente extends Receta { veces: number; }
export interface Historial { id: number; cita: Cita; diagnostico: string; tratamiento: string; observaciones: string | null; recetas: Receta[]; }
export interface Atencion { diagnostico: string; tratamiento: string; observaciones: string; recetas: Receta[]; }
export interface DatosAtencion { cita: Cita; expediente: Historial[]; recetasFrecuentes: RecetaFrecuente[]; }
export interface PacienteAtendido { id: number; nombre: string; dni: string; sexo: string; ultimaAtencion: string; totalAtenciones: number; }
export interface Ajustes { idUsuario: number; rol: string; dni: string; email: string; nombre: string; apellido: string; username: string; password?: string; cmp: string; idEspecialidad: number; }
export interface Ficha { fechaNacimiento: string; sexo: string; direccion: string; }
export interface MedicoFrecuente { idUsuario: number; nombre: string; especialidad: string; atenciones: number; }
export interface ResumenPaciente { ficha: Ficha | null; proximaCita: string | null; porPagar: number; atendidas: number; reservadas: number; medicosFrecuentes: MedicoFrecuente[]; }
export interface Pagable { cita: Cita; monto: number; }
export interface Movimiento { tipo: string; fecha: string; detalle: string; destino: string; metodoPago: string; monto: number; }
export interface EstadoCuenta { total: number; movimientos: Movimiento[]; }
