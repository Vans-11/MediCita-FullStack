package com.medifarma.medicita.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.medifarma.medicita.dto.Respuestas;
import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.exception.ReglaNegocioException;
import com.medifarma.medicita.model.*;
import com.medifarma.medicita.repository.*;

import lombok.RequiredArgsConstructor;

// Cada método recibe el username del token: un paciente solo ve y modifica lo suyo
@Service
@RequiredArgsConstructor
@Transactional
public class PacienteService {

	private final UsuarioService usuarioService;
	private final IPacienteRepository repoPaciente;
	private final IMedicoRepository repoMedico;
	private final ICitaRepository repoCita;
	private final IHorarioRepository repoHorario;
	private final IHistorialRepository repoHistorial;
	private final IRecetaRepository repoReceta;
	private final IPagoRepository repoPago;
	private final IDonacionRepository repoDonacion;

	@Value("${medicita.precio-consulta}")
	private BigDecimal precioConsulta;

	public ResumenPaciente resumen(String username) {
		Usuario u = usuarioService.porUsername(username);
		FichaVista ficha = repoPaciente.findByUsuarioId(u.getId())
				.map(p -> new FichaVista(p.getFechaNacimiento(), p.getSexo(), p.getDireccion()))
				.orElse(null);
		List<Cita> citas = misCitasEntidad(u);
		LocalDate proxima = citas.stream().filter(c -> "RESERVA".equals(c.getEstado()))
				.map(c -> c.getHorario().getFecha()).filter(f -> !f.isBefore(LocalDate.now()))
				.min(Comparator.naturalOrder()).orElse(null);
		Map<Medico, Long> porMedico = citas.stream().filter(c -> "ATENDIDA".equals(c.getEstado()))
				.collect(Collectors.groupingBy(c -> c.getHorario().getMedico(), Collectors.counting()));
		List<MedicoFrecuente> frecuentes = porMedico.entrySet().stream()
				.filter(e -> "A".equals(e.getKey().getUsuario().getEstado()))
				.sorted(Map.Entry.<Medico, Long>comparingByValue().reversed()).limit(3)
				.map(e -> new MedicoFrecuente(e.getKey().getUsuario().getId(),
						Respuestas.nombreCompleto(e.getKey().getUsuario()),
						e.getKey().getEspecialidad().getNombre(), e.getValue()))
				.toList();
		return new ResumenPaciente(ficha, proxima, contar(citas, "PENDIENTE"), contar(citas, "ATENDIDA"),
				contar(citas, "RESERVA"), frecuentes);
	}

	public void guardarFicha(String username, Solicitudes.Ficha datos) {
		Usuario u = usuarioService.porUsername(username);
		Paciente p = repoPaciente.findByUsuarioId(u.getId()).orElseGet(Paciente::new);
		p.setUsuario(u);
		p.setFechaNacimiento(datos.fechaNacimiento());
		p.setSexo(datos.sexo());
		p.setDireccion(datos.direccion().trim());
		repoPaciente.save(p);
	}

	public List<CitaVista> citas(String username) {
		return misCitasEntidad(usuarioService.porUsername(username)).stream().map(CitaVista::de).toList();
	}

	public List<HorarioVista> horariosDisponibles() {
		return repoHorario.disponibles(LocalDate.now()).stream().map(HorarioVista::de).toList();
	}

	public void reservar(String username, Solicitudes.Reserva datos) {
		Paciente p = repoPaciente.findByUsuarioId(usuarioService.porUsername(username).getId())
				.orElseThrow(() -> new ReglaNegocioException("Primero completa tu ficha médica"));
		Cita cita = new Cita();
		cita.setPaciente(p);
		cita.setHorario(horarioLibre(datos.idHorario()));
		cita.setMotivo(datos.motivo().trim());
		cita.setEstado("PENDIENTE");
		repoCita.save(cita);
	}

	public void cancelar(String username, Integer idCita) {
		citaPendiente(username, idCita).setEstado("CANCELADA");
	}

	public Pagable datosPago(String username, Integer idCita) {
		return new Pagable(CitaVista.de(citaPendiente(username, idCita)), precioConsulta);
	}

	public void pagar(String username, Integer idCita, String metodoPago) {
		Cita cita = citaPendiente(username, idCita);
		if (!"A".equals(cita.getHorario().getMedico().getUsuario().getEstado())) {
			throw new ReglaNegocioException("El médico ya no está disponible");
		}
		Pago pago = new Pago();
		pago.setCita(cita);
		pago.setMonto(precioConsulta);
		pago.setMetodoPago(metodoPago);
		repoPago.save(pago);
		cita.setEstado("RESERVA");
	}

	// Solo horarios libres del mismo médico
	public List<HorarioVista> horariosParaReprogramar(String username, Integer idCita) {
		Integer idMedico = citaPendiente(username, idCita).getHorario().getMedico().getId();
		return repoHorario.disponibles(LocalDate.now()).stream()
				.filter(h -> h.getMedico().getId().equals(idMedico)).map(HorarioVista::de).toList();
	}

	public void reprogramar(String username, Integer idCita, Integer idHorario) {
		Cita cita = citaPendiente(username, idCita);
		Horario nuevo = horarioLibre(idHorario);
		if (!nuevo.getMedico().getId().equals(cita.getHorario().getMedico().getId())) {
			throw new ReglaNegocioException("El horario debe ser del mismo médico");
		}
		cita.setHorario(nuevo);
	}

	public HistorialVista historial(String username, Integer idCita) {
		Cita cita = citaPropia(username, idCita);
		return repoHistorial.findByCitaId(idCita)
				.map(h -> new HistorialVista(h.getId(), CitaVista.de(cita), h.getDiagnostico(), h.getTratamiento(),
						h.getObservaciones(),
						repoReceta.findByHistorialId(h.getId()).stream().map(RecetaVista::de).toList()))
				.orElseThrow(() -> new ReglaNegocioException("Aún no se registró un diagnóstico para esta cita"));
	}

	public EstadoCuenta estadoCuenta(String username) {
		Integer id = usuarioService.porUsername(username).getId();
		List<Movimiento> movimientos = new ArrayList<>();
		repoPago.findByCitaPacienteUsuarioId(id).forEach(p -> movimientos.add(new Movimiento("Consulta",
				p.getFechaPago(), p.getCita().getMotivo(),
				"Dr(a). " + p.getCita().getHorario().getMedico().getUsuario().getApellido(), p.getMetodoPago(),
				p.getMonto())));
		repoDonacion.findByDonanteId(id).forEach(d -> movimientos.add(new Movimiento("Donación",
				d.getFechaDonacion(), "Aporte voluntario",
				d.getMedico() != null ? "Dr(a). " + d.getMedico().getApellido() : "-", d.getMetodoPago(),
				d.getMonto())));
		movimientos.sort(Comparator.comparing(Movimiento::fecha).reversed());
		BigDecimal total = movimientos.stream().map(Movimiento::monto).reduce(BigDecimal.ZERO, BigDecimal::add);
		return new EstadoCuenta(total, movimientos);
	}

	public List<MedicoVista> medicosActivos() {
		return repoMedico.findAll().stream().filter(m -> "A".equals(m.getUsuario().getEstado()))
				.map(MedicoVista::de).toList();
	}

	public void donar(String username, Solicitudes.DonacionNueva datos) {
		Usuario paciente = usuarioService.porUsername(username);
		Medico medico = repoMedico.findByUsuarioId(datos.idMedico())
				.filter(m -> "A".equals(m.getUsuario().getEstado()))
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("El médico"));
		String texto = datos.mensaje() == null || datos.mensaje().isBlank() ? "Gracias por su excelente atención."
				: datos.mensaje().trim();
		String mensaje = "De " + Respuestas.nombreCompleto(paciente) + ": " + texto;
		Donacion d = new Donacion();
		d.setMedico(medico.getUsuario());
		d.setDonante(paciente);
		d.setMonto(datos.monto());
		d.setMetodoPago(datos.metodoPago());
		d.setMensaje(mensaje.length() > 250 ? mensaje.substring(0, 250) : mensaje);
		repoDonacion.save(d);
	}

	private List<Cita> misCitasEntidad(Usuario u) {
		return repoCita.findByPacienteUsuarioIdOrderByHorarioFechaDesc(u.getId());
	}

	private long contar(List<Cita> citas, String estado) {
		return citas.stream().filter(c -> estado.equals(c.getEstado())).count();
	}

	private Horario horarioLibre(Integer idHorario) {
		Horario h = repoHorario.findById(idHorario)
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("El horario"));
		if (h.getFecha().isBefore(LocalDate.now()) || !"A".equals(h.getMedico().getUsuario().getEstado())
				|| repoCita.existsByHorarioIdAndEstadoNot(idHorario, "CANCELADA")) {
			throw new ReglaNegocioException("Ese horario ya no está disponible");
		}
		return h;
	}

	private Cita citaPropia(String username, Integer idCita) {
		Integer idUsuario = usuarioService.porUsername(username).getId();
		return repoCita.findById(idCita)
				.filter(c -> c.getPaciente().getUsuario().getId().equals(idUsuario))
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("La cita"));
	}

	private Cita citaPendiente(String username, Integer idCita) {
		Cita cita = citaPropia(username, idCita);
		if (!"PENDIENTE".equals(cita.getEstado())) {
			throw new ReglaNegocioException("La cita ya no está pendiente");
		}
		return cita;
	}
}
