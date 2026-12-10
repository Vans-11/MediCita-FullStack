package com.medifarma.medicita.controller;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.model.Especialidad;
import com.medifarma.medicita.service.AdminService;
import com.medifarma.medicita.service.UsuarioService;
import org.springframework.format.annotation.DateTimeFormat;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

	private final AdminService service;
	private final UsuarioService usuarioService;

	@GetMapping("/resumen")
	public ResumenAdmin resumen() {
		return service.resumen();
	}

	@PutMapping("/password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void password(Principal p, @Valid @RequestBody Solicitudes.CambioPassword datos) {
		usuarioService.cambiarPassword(usuarioService.porUsername(p.getName()), datos.password());
	}

	@GetMapping("/citas")
	public List<CitaVista> citas() {
		return service.citas();
	}

	@GetMapping("/donaciones")
	public Donaciones donaciones() {
		return service.donaciones();
	}

	@GetMapping("/finanzas")
	public Finanzas finanzas(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
		return service.finanzas(inicio, fin);
	}

	@GetMapping("/especialidades")
	public List<Especialidad> especialidades() {
		return service.especialidades();
	}

	@PostMapping("/especialidades")
	@ResponseStatus(HttpStatus.CREATED)
	public Especialidad crearEspecialidad(@Valid @RequestBody Solicitudes.NuevaEspecialidad datos) {
		return service.crearEspecialidad(datos.nombre());
	}

	@PatchMapping("/especialidades/{id}/estado")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void alternarEspecialidad(@PathVariable Integer id) {
		service.alternarEspecialidad(id);
	}

	@GetMapping("/medicos")
	public List<MedicoVista> medicos() {
		return service.medicos();
	}

	@PostMapping("/medicos")
	@ResponseStatus(HttpStatus.CREATED)
	public MedicoVista crearMedico(@Valid @RequestBody Solicitudes.NuevoMedico datos) {
		return service.crearMedico(datos);
	}

	@PatchMapping("/medicos/{id}/estado")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void alternarMedico(@PathVariable Integer id) {
		service.alternarMedico(id);
	}

	@PostMapping("/medicos/{id}/cancelar-citas")
	public Map<String, Integer> cancelarCitas(@PathVariable Integer id) {
		return Map.of("cantidad", service.cancelarCitasMedico(id));
	}

	@GetMapping("/pacientes")
	public List<PacienteVista> pacientes() {
		return service.pacientes();
	}

	@PatchMapping("/pacientes/{id}/estado")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void alternarPaciente(@PathVariable Integer id) {
		service.alternarPaciente(id);
	}

	@PostMapping("/horarios")
	public Map<String, Integer> generarHorarios(@Valid @RequestBody Solicitudes.GenerarHorarios datos) {
		return Map.of("cantidad", service.generarHorarios(datos));
	}

	@DeleteMapping("/horarios/vencidos")
	public Map<String, Integer> limpiarHorarios() {
		return Map.of("cantidad", service.limpiarHorarios());
	}

	@GetMapping("/reportes")
	public Reportes reportes() {
		return service.reportes();
	}

}
