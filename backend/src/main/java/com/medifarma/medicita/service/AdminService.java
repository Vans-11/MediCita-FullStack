package com.medifarma.medicita.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.medifarma.medicita.dto.Respuestas;
import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.exception.ReglaNegocioException;
import com.medifarma.medicita.model.*;
import com.medifarma.medicita.repository.*;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminService {

	private final UsuarioService usuarioService;
	private final IPacienteRepository repoPaciente;
	private final IMedicoRepository repoMedico;
	private final IEspecialidadRepository repoEspecialidad;
	private final ICitaRepository repoCita;
	private final IHorarioRepository repoHorario;
	private final IPagoRepository repoPago;
	private final IDonacionRepository repoDonacion;
	private final IRecetaRepository repoReceta;

	public ResumenAdmin resumen() {
		BigDecimal ingresos = repoPago.findAll().stream().map(Pago::getMonto).reduce(BigDecimal.ZERO, BigDecimal::add);
		return new ResumenAdmin(repoPaciente.count(), repoMedico.count(), repoEspecialidad.count(), ingresos);
	}

	public List<CitaVista> citas() {
		return repoCita.findAll(Sort.by("id")).stream().map(CitaVista::de).toList();
	}

	public Donaciones donaciones() {
		List<Donacion> lista = repoDonacion.findAll(Sort.by(Sort.Direction.DESC, "fechaDonacion"));
		BigDecimal total = lista.stream().map(Donacion::getMonto).reduce(BigDecimal.ZERO, BigDecimal::add);
		return new Donaciones(total, lista.stream().map(DonacionVista::de).toList());
	}

	public Finanzas finanzas(LocalDate inicio, LocalDate fin) {
		LocalDateTime desde = inicio != null ? inicio.atStartOfDay() : LocalDate.of(2000, 1, 1).atStartOfDay();
		LocalDateTime hasta = fin != null ? fin.atTime(LocalTime.MAX) : LocalDate.of(2100, 1, 1).atStartOfDay();
		List<Pago> pagos = repoPago.findByFechaPagoBetweenOrderByFechaPagoDesc(desde, hasta);
		BigDecimal total = pagos.stream().map(Pago::getMonto).reduce(BigDecimal.ZERO, BigDecimal::add);
		return new Finanzas(total, pagos.stream()
				.map(p -> new PagoVista(p.getId(), Respuestas.nombreCompleto(p.getCita().getPaciente().getUsuario()),
						p.getMonto(), p.getMetodoPago(), p.getFechaPago()))
				.toList());
	}

	public List<Especialidad> especialidades() {
		return repoEspecialidad.findAll(Sort.by("id"));
	}

	public Especialidad crearEspecialidad(String nombre) {
		String limpio = nombre.trim();
		if (repoEspecialidad.existsByNombreIgnoreCase(limpio)) {
			throw new ReglaNegocioException("La especialidad '" + limpio + "' ya existe");
		}
		Especialidad e = new Especialidad();
		e.setNombre(limpio);
		return repoEspecialidad.save(e);
	}

	public void alternarEspecialidad(Integer id) {
		Especialidad e = especialidad(id);
		e.setEstado("A".equals(e.getEstado()) ? "I" : "A");
	}

	public List<MedicoVista> medicos() {
		return repoMedico.findAll(Sort.by("id")).stream().map(MedicoVista::de).toList();
	}

	public MedicoVista crearMedico(Solicitudes.NuevoMedico datos) {
		if (repoMedico.existsByCmp(datos.cmp().trim())) {
			throw new ReglaNegocioException("El CMP ya está registrado");
		}
		Especialidad esp = especialidad(datos.idEspecialidad());
		if (!"A".equals(esp.getEstado())) {
			throw new ReglaNegocioException("La especialidad está inactiva");
		}
		Medico m = new Medico();
		m.setUsuario(usuarioService.crear(datos.usuario(), "MEDICO"));
		m.setCmp(datos.cmp().trim());
		m.setEspecialidad(esp);
		return MedicoVista.de(repoMedico.save(m));
	}

	public void alternarMedico(Integer id) {
		usuarioService.alternarEstado(medico(id).getUsuario());
	}

	// El médico no podrá asistir: se anulan sus citas pendientes y reservadas
	public int cancelarCitasMedico(Integer id) {
		List<Cita> citas = repoCita.findByHorarioMedicoIdAndEstadoInOrderByHorarioFechaAscHorarioHoraInicioAsc(
				medico(id).getId(), List.of("PENDIENTE", "RESERVA"));
		citas.forEach(c -> c.setEstado("CANCELADA"));
		return citas.size();
	}

	public List<PacienteVista> pacientes() {
		return repoPaciente.findAll(Sort.by("id")).stream().map(PacienteVista::de).toList();
	}

	public void alternarPaciente(Integer id) {
		Paciente p = repoPaciente.findById(id).orElseThrow(() -> ReglaNegocioException.noEncontrado("El paciente"));
		usuarioService.alternarEstado(p.getUsuario());
	}

	public int generarHorarios(Solicitudes.GenerarHorarios d) {
		if (d.fechaInicio().isAfter(d.fechaFin()) || !d.horaInicio().isBefore(d.horaFin())) {
			throw new ReglaNegocioException("La fecha u hora de inicio no puede ser mayor que la de fin");
		}
		if (d.fechaInicio().isBefore(LocalDate.now())) {
			throw new ReglaNegocioException("No se pueden crear turnos en fechas pasadas");
		}
		if (d.fechaFin().isAfter(d.fechaInicio().plusDays(60))) {
			throw new ReglaNegocioException("Genera como máximo 60 días a la vez");
		}
		Medico medico = medico(d.idMedico());
		List<Horario> nuevos = new ArrayList<>();
		for (LocalDate fecha = d.fechaInicio(); !fecha.isAfter(d.fechaFin()); fecha = fecha.plusDays(1)) {
			List<Horario> existentes = repoHorario.findByMedicoIdAndFecha(medico.getId(), fecha);
			int desde = d.horaInicio().toSecondOfDay() / 60;
			int hasta = d.horaFin().toSecondOfDay() / 60;
			// se cuenta en minutos para no dar la vuelta a la medianoche
			for (int min = desde; min + d.intervalo() <= hasta; min += d.intervalo()) {
				LocalTime inicio = LocalTime.ofSecondOfDay(min * 60L);
				LocalTime fin = inicio.plusMinutes(d.intervalo());
				boolean cruza = existentes.stream()
						.anyMatch(h -> inicio.isBefore(h.getHoraFin()) && fin.isAfter(h.getHoraInicio()));
				if (cruza) {
					continue;
				}
				Horario h = new Horario();
				h.setMedico(medico);
				h.setFecha(fecha);
				h.setHoraInicio(inicio);
				h.setHoraFin(fin);
				nuevos.add(h);
			}
		}
		repoHorario.saveAll(nuevos);
		return nuevos.size();
	}

	public int limpiarHorarios() {
		List<Horario> vencidos = repoHorario.vencidosSinCita(LocalDate.now());
		repoHorario.deleteAll(vencidos);
		return vencidos.size();
	}

	public Reportes reportes() {
		return new Reportes(
				ranking(repoCita.rankingEspecialidades(), 5, f -> new Ranking((String) f[0], f[1] + " citas")),
				ranking(repoCita.rankingMedicosAtenciones(), 5,
						f -> new Ranking("Dr(a). " + f[0] + " " + f[1], f[2] + " atenciones")),
				ranking(repoDonacion.rankingMedicos(), 5,
						f -> new Ranking("Dr(a). " + f[0] + " " + f[1], "S/ " + f[2])),
				ranking(repoReceta.rankingMedicamentos(), 10,
						f -> new Ranking((String) f[0], f[1] + " recetados")));
	}

	private List<Ranking> ranking(List<Object[]> filas, int max, Function<Object[], Ranking> mapear) {
		return filas.stream().limit(max).map(mapear).toList();
	}

	private Medico medico(Integer id) {
		return repoMedico.findById(id).orElseThrow(() -> ReglaNegocioException.noEncontrado("El médico"));
	}

	private Especialidad especialidad(Integer id) {
		return repoEspecialidad.findById(id)
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("La especialidad"));
	}
}
