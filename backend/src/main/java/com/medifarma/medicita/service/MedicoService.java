package com.medifarma.medicita.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.medifarma.medicita.dto.Respuestas;
import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.exception.ReglaNegocioException;
import com.medifarma.medicita.model.*;
import com.medifarma.medicita.repository.*;

import lombok.RequiredArgsConstructor;

// Cada método recibe el username del token: un médico solo ve y modifica lo suyo
@Service
@RequiredArgsConstructor
@Transactional
public class MedicoService {

	private static final List<String> POR_ATENDER = List.of("PENDIENTE", "RESERVA");

	private final UsuarioService usuarioService;
	private final IUsuarioRepository repoUsuario;
	private final IMedicoRepository repoMedico;
	private final IEspecialidadRepository repoEspecialidad;
	private final ICitaRepository repoCita;
	private final IHorarioRepository repoHorario;
	private final IHistorialRepository repoHistorial;
	private final IRecetaRepository repoReceta;
	private final IDonacionRepository repoDonacion;

	public ResumenMedico resumen(String username) {
		Medico m = medico(username);
		YearMonth mes = YearMonth.now();
		long atendidasMes = citas(m, List.of("ATENDIDA")).stream()
				.filter(c -> YearMonth.from(c.getHorario().getFecha()).equals(mes)).count();
		BigDecimal recibido = repoDonacion.findByMedicoIdOrderByFechaDonacionDesc(m.getUsuario().getId()).stream()
				.map(Donacion::getMonto).reduce(BigDecimal.ZERO, BigDecimal::add);
		return new ResumenMedico(citas(m, POR_ATENDER).size(), atendidasMes, turnosLibres(username).size(),
				recibido, m.getUsuario().getTelefono(), m.getUsuario().getEmail());
	}

	public void actualizarContacto(String username, Solicitudes.Contacto datos) {
		Usuario u = medico(username).getUsuario();
		String email = datos.email().trim().toLowerCase();
		if (!email.equals(u.getEmail()) && repoUsuario.existsByEmail(email)) {
			throw new ReglaNegocioException("El correo ya está en uso");
		}
		u.setEmail(email);
		u.setTelefono(datos.telefono());
	}

	public List<CitaVista> citasPorAtender(String username) {
		return citas(medico(username), POR_ATENDER).stream().map(CitaVista::de).toList();
	}

	public List<CitaVista> agenda(String username) {
		return citas(medico(username), List.of("ATENDIDA", "CANCELADA", "AUSENTE")).stream()
				.map(CitaVista::de).toList();
	}

	public void cancelar(String username, Integer idCita) {
		citaVigente(username, idCita).setEstado("CANCELADA");
	}

	public void marcarAusente(String username, Integer idCita) {
		citaVigente(username, idCita).setEstado("AUSENTE");
	}

	public DatosAtencion datosAtencion(String username, Integer idCita) {
		Cita cita = citaVigente(username, idCita);
		List<HistorialVista> expediente = repoHistorial
				.findByCitaPacienteIdOrderByCitaHorarioFechaDesc(cita.getPaciente().getId()).stream()
				.map(this::vista).toList();
		List<RecetaFrecuente> frecuentes = repoReceta.masUsadasPorMedico(cita.getHorario().getMedico().getId())
				.stream().limit(6)
				.map(f -> new RecetaFrecuente((String) f[0], (String) f[1], (String) f[2], (String) f[3],
						(Long) f[4]))
				.toList();
		return new DatosAtencion(CitaVista.de(cita), expediente, frecuentes);
	}

	// Guarda historial + recetas y marca la cita como ATENDIDA (todo o nada)
	public void atender(String username, Integer idCita, Solicitudes.Atencion datos) {
		Cita cita = citaVigente(username, idCita);
		if (!"RESERVA".equals(cita.getEstado())) {
			throw new ReglaNegocioException("La cita todavía no está pagada");
		}
		Historial h = new Historial();
		h.setCita(cita);
		h.setDiagnostico(datos.diagnostico());
		h.setTratamiento(datos.tratamiento());
		h.setObservaciones(datos.observaciones());
		repoHistorial.save(h);
		for (Solicitudes.RecetaDatos r : datos.recetas()) {
			Receta receta = new Receta();
			receta.setHistorial(h);
			copiar(r, receta);
			repoReceta.save(receta);
		}
		cita.setEstado("ATENDIDA");
	}

	public List<HorarioVista> turnosLibres(String username) {
		Integer id = medico(username).getId();
		return repoHorario.disponibles(LocalDate.now()).stream()
				.filter(h -> h.getMedico().getId().equals(id)).map(HorarioVista::de).toList();
	}

	public List<PacienteAtendido> pacientesAtendidos(String username) {
		Map<Integer, PacienteAtendido> mapa = new LinkedHashMap<>();
		for (Cita c : citas(medico(username), List.of("ATENDIDA"))) {
			Paciente p = c.getPaciente();
			mapa.merge(p.getId(),
					new PacienteAtendido(p.getId(), Respuestas.nombreCompleto(p.getUsuario()),
							p.getUsuario().getDni(), p.getSexo(), c.getHorario().getFecha(), 1),
					// las citas llegan de la más antigua a la más reciente
					(antes, ahora) -> new PacienteAtendido(antes.id(), antes.nombre(), antes.dni(), antes.sexo(),
							ahora.ultimaAtencion(), antes.totalAtenciones() + 1));
		}
		return List.copyOf(mapa.values());
	}

	public List<HistorialVista> atencionesDe(String username, Integer idPaciente) {
		return repoHistorial.findByCitaHorarioMedicoIdAndCitaPacienteIdOrderByCitaHorarioFechaDesc(
				medico(username).getId(), idPaciente).stream().map(this::vista).toList();
	}

	public HistorialVista historial(String username, Integer idHistorial) {
		return vista(historialPropio(username, idHistorial));
	}

	public void corregirHistorial(String username, Integer idHistorial, Solicitudes.Atencion datos) {
		Historial h = historialPropio(username, idHistorial);
		h.setDiagnostico(datos.diagnostico());
		h.setTratamiento(datos.tratamiento());
		h.setObservaciones(datos.observaciones());
		for (Receta receta : repoReceta.findByHistorialId(idHistorial)) {
			datos.recetas().stream().filter(r -> receta.getId().equals(r.id())).findFirst()
					.ifPresent(r -> copiar(r, receta));
		}
	}

	public List<DonacionVista> reconocimientos(String username) {
		return repoDonacion.findByMedicoIdOrderByFechaDonacionDesc(medico(username).getUsuario().getId()).stream()
				.map(DonacionVista::de).toList();
	}

	public AjustesVista ajustes(String username) {
		Medico m = medico(username);
		Usuario u = m.getUsuario();
		return new AjustesVista(u.getId(), u.getRol(), u.getDni(), u.getEmail(), u.getNombre(), u.getApellido(),
				u.getUsername(), m.getCmp(), m.getEspecialidad().getId());
	}

	public void guardarAjustes(String username, Solicitudes.Ajustes datos) {
		Medico m = medico(username);
		Usuario u = m.getUsuario();
		String nuevoUsername = datos.username().trim().toLowerCase();
		if (!nuevoUsername.equals(u.getUsername()) && repoUsuario.existsByUsername(nuevoUsername)) {
			throw new ReglaNegocioException("El nombre de usuario ya está en uso");
		}
		String cmp = datos.cmp().trim();
		if (!cmp.equals(m.getCmp()) && repoMedico.existsByCmp(cmp)) {
			throw new ReglaNegocioException("El CMP ya está registrado");
		}
		u.setNombre(datos.nombre().trim());
		u.setApellido(datos.apellido().trim());
		u.setUsername(nuevoUsername);
		m.setCmp(cmp);
		m.setEspecialidad(repoEspecialidad.findById(datos.idEspecialidad())
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("La especialidad")));
		if (datos.password() != null && !datos.password().isBlank()) {
			if (datos.password().length() < 8) {
				throw new ReglaNegocioException("La contraseña debe tener mínimo 8 caracteres");
			}
			usuarioService.cambiarPassword(u, datos.password());
		}
	}

	private Medico medico(String username) {
		return repoMedico.findByUsuarioId(usuarioService.porUsername(username).getId())
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("El médico"));
	}

	private List<Cita> citas(Medico m, List<String> estados) {
		return repoCita.findByHorarioMedicoIdAndEstadoInOrderByHorarioFechaAscHorarioHoraInicioAsc(m.getId(),
				estados);
	}

	private Cita citaVigente(String username, Integer idCita) {
		Integer idMedico = medico(username).getId();
		Cita cita = repoCita.findById(idCita)
				.filter(c -> c.getHorario().getMedico().getId().equals(idMedico))
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("La cita"));
		if (!POR_ATENDER.contains(cita.getEstado())) {
			throw new ReglaNegocioException("La cita ya está " + cita.getEstado());
		}
		return cita;
	}

	private Historial historialPropio(String username, Integer idHistorial) {
		Integer idMedico = medico(username).getId();
		return repoHistorial.findById(idHistorial)
				.filter(h -> h.getCita().getHorario().getMedico().getId().equals(idMedico))
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("El historial"));
	}

	private HistorialVista vista(Historial h) {
		return new HistorialVista(h.getId(), CitaVista.de(h.getCita()), h.getDiagnostico(), h.getTratamiento(),
				h.getObservaciones(),
				repoReceta.findByHistorialId(h.getId()).stream().map(RecetaVista::de).toList());
	}

	private void copiar(Solicitudes.RecetaDatos origen, Receta destino) {
		destino.setMedicamento(origen.medicamento());
		destino.setDosis(origen.dosis());
		destino.setFrecuencia(origen.frecuencia());
		destino.setDuracion(origen.duracion());
	}
}
