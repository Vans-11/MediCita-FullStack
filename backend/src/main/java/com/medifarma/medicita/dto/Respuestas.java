package com.medifarma.medicita.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import com.medifarma.medicita.model.*;

/** Datos que el backend devuelve. Nunca se envía la entidad Usuario completa. */
public final class Respuestas {

	private Respuestas() {
	}

	public static String nombreCompleto(Usuario u) {
		return u.getNombre() + " " + u.getApellido();
	}

	public record Sesion(Integer id, String nombre, String apellido, String username, String rol,
			String especialidad) {
	}

	public record CitaVista(Integer id, String paciente, Integer idPaciente, String medico, Integer idUsuarioMedico,
			String especialidad, LocalDate fecha, LocalTime horaInicio, LocalTime horaFin, String motivo,
			String estado) {

		public static CitaVista de(Cita c) {
			Horario h = c.getHorario();
			Medico m = h.getMedico();
			return new CitaVista(c.getId(), nombreCompleto(c.getPaciente().getUsuario()), c.getPaciente().getId(),
					nombreCompleto(m.getUsuario()), m.getUsuario().getId(), m.getEspecialidad().getNombre(),
					h.getFecha(), h.getHoraInicio(), h.getHoraFin(), c.getMotivo(), c.getEstado());
		}
	}

	public record HorarioVista(Integer id, String medico, String especialidad, LocalDate fecha,
			LocalTime horaInicio, LocalTime horaFin) {

		public static HorarioVista de(Horario h) {
			return new HorarioVista(h.getId(), nombreCompleto(h.getMedico().getUsuario()),
					h.getMedico().getEspecialidad().getNombre(), h.getFecha(), h.getHoraInicio(), h.getHoraFin());
		}
	}

	public record MedicoVista(Integer id, Integer idUsuario, String nombre, String dni, String cmp,
			String especialidad, String email, String estado) {

		public static MedicoVista de(Medico m) {
			Usuario u = m.getUsuario();
			return new MedicoVista(m.getId(), u.getId(), nombreCompleto(u), u.getDni(), m.getCmp(),
					m.getEspecialidad().getNombre(), u.getEmail(), u.getEstado());
		}
	}

	public record PacienteVista(Integer id, String nombre, String dni, String email, String telefono, String sexo,
			String direccion, String estado) {

		public static PacienteVista de(Paciente p) {
			Usuario u = p.getUsuario();
			return new PacienteVista(p.getId(), nombreCompleto(u), u.getDni(), u.getEmail(), u.getTelefono(),
					p.getSexo(), p.getDireccion(), u.getEstado());
		}
	}

	public record PagoVista(Integer id, String paciente, BigDecimal monto, String metodoPago, LocalDateTime fecha) {
	}

	public record Finanzas(BigDecimal total, List<PagoVista> pagos) {
	}

	public record DonacionVista(Integer id, String donante, String medico, BigDecimal monto, String metodoPago,
			LocalDateTime fecha, String mensaje) {

		public static DonacionVista de(Donacion d) {
			return new DonacionVista(d.getId(),
					d.getDonante() != null ? nombreCompleto(d.getDonante()) : "Anónimo",
					d.getMedico() != null ? nombreCompleto(d.getMedico()) : "-",
					d.getMonto(), d.getMetodoPago(), d.getFechaDonacion(), d.getMensaje());
		}
	}

	public record Donaciones(BigDecimal total, List<DonacionVista> donaciones) {
	}

	public record ResumenAdmin(long pacientes, long medicos, long especialidades, BigDecimal ingresos) {
	}

	public record Ranking(String nombre, String valor) {
	}

	public record Reportes(List<Ranking> especialidades, List<Ranking> medicos, List<Ranking> donaciones,
			List<Ranking> medicamentos) {
	}

	public record ResumenMedico(long citasPorAtender, long atendidasMes, long turnosLibres,
			BigDecimal reconocimientos, String telefono, String email) {
	}

	public record RecetaVista(Integer id, String medicamento, String dosis, String frecuencia, String duracion) {

		public static RecetaVista de(Receta r) {
			return new RecetaVista(r.getId(), r.getMedicamento(), r.getDosis(), r.getFrecuencia(), r.getDuracion());
		}
	}

	public record RecetaFrecuente(String medicamento, String dosis, String frecuencia, String duracion, long veces) {
	}

	public record HistorialVista(Integer id, CitaVista cita, String diagnostico, String tratamiento,
			String observaciones, List<RecetaVista> recetas) {
	}

	public record DatosAtencion(CitaVista cita, List<HistorialVista> expediente,
			List<RecetaFrecuente> recetasFrecuentes) {
	}

	public record PacienteAtendido(Integer id, String nombre, String dni, String sexo, LocalDate ultimaAtencion,
			long totalAtenciones) {
	}

	public record AjustesVista(Integer idUsuario, String rol, String dni, String email, String nombre,
			String apellido, String username, String cmp, Integer idEspecialidad) {
	}

	public record FichaVista(LocalDate fechaNacimiento, String sexo, String direccion) {
	}

	public record MedicoFrecuente(Integer idUsuario, String nombre, String especialidad, long atenciones) {
	}

	public record ResumenPaciente(FichaVista ficha, LocalDate proximaCita, long porPagar, long atendidas,
			long reservadas, List<MedicoFrecuente> medicosFrecuentes) {
	}

	public record Pagable(CitaVista cita, BigDecimal monto) {
	}

	public record Movimiento(String tipo, LocalDateTime fecha, String detalle, String destino, String metodoPago,
			BigDecimal monto) {
	}

	public record EstadoCuenta(BigDecimal total, List<Movimiento> movimientos) {
	}
}
