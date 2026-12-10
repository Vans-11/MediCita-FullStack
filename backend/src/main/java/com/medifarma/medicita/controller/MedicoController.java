package com.medifarma.medicita.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.model.Especialidad;
import com.medifarma.medicita.repository.IEspecialidadRepository;
import com.medifarma.medicita.service.MedicoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/medico")
@RequiredArgsConstructor
public class MedicoController {

	private final MedicoService service;
	private final IEspecialidadRepository repoEspecialidad;

	@GetMapping("/resumen")
	public ResumenMedico resumen(Principal p) {
		return service.resumen(p.getName());
	}

	@PutMapping("/contacto")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void contacto(Principal p, @Valid @RequestBody Solicitudes.Contacto datos) {
		service.actualizarContacto(p.getName(), datos);
	}

	@GetMapping("/citas")
	public List<CitaVista> citas(Principal p) {
		return service.citasPorAtender(p.getName());
	}

	@GetMapping("/agenda")
	public List<CitaVista> agenda(Principal p) {
		return service.agenda(p.getName());
	}

	@PatchMapping("/citas/{id}/cancelar")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void cancelar(Principal p, @PathVariable Integer id) {
		service.cancelar(p.getName(), id);
	}

	@PatchMapping("/citas/{id}/ausente")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void ausente(Principal p, @PathVariable Integer id) {
		service.marcarAusente(p.getName(), id);
	}

	@GetMapping("/citas/{id}/atencion")
	public DatosAtencion datosAtencion(Principal p, @PathVariable Integer id) {
		return service.datosAtencion(p.getName(), id);
	}

	@PostMapping("/citas/{id}/atencion")
	@ResponseStatus(HttpStatus.CREATED)
	public void atender(Principal p, @PathVariable Integer id, @Valid @RequestBody Solicitudes.Atencion datos) {
		service.atender(p.getName(), id, datos);
	}

	@GetMapping("/turnos-libres")
	public List<HorarioVista> turnosLibres(Principal p) {
		return service.turnosLibres(p.getName());
	}

	@GetMapping("/pacientes")
	public List<PacienteAtendido> pacientes(Principal p) {
		return service.pacientesAtendidos(p.getName());
	}

	@GetMapping("/pacientes/{id}/historiales")
	public List<HistorialVista> atenciones(Principal p, @PathVariable Integer id) {
		return service.atencionesDe(p.getName(), id);
	}

	@GetMapping("/historiales/{id}")
	public HistorialVista historial(Principal p, @PathVariable Integer id) {
		return service.historial(p.getName(), id);
	}

	@PutMapping("/historiales/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void corregir(Principal p, @PathVariable Integer id, @Valid @RequestBody Solicitudes.Atencion datos) {
		service.corregirHistorial(p.getName(), id, datos);
	}

	@GetMapping("/reconocimientos")
	public List<DonacionVista> reconocimientos(Principal p) {
		return service.reconocimientos(p.getName());
	}

	@GetMapping("/ajustes")
	public AjustesVista ajustes(Principal p) {
		return service.ajustes(p.getName());
	}

	@PutMapping("/ajustes")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void guardarAjustes(Principal p, @Valid @RequestBody Solicitudes.Ajustes datos) {
		service.guardarAjustes(p.getName(), datos);
	}

	@GetMapping("/especialidades")
	public List<Especialidad> especialidades() {
		return repoEspecialidad.findAll();
	}

}
