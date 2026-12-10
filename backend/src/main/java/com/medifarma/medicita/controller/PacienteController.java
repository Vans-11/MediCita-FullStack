package com.medifarma.medicita.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.service.PacienteService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/paciente")
@RequiredArgsConstructor
public class PacienteController {

	private final PacienteService service;

	@GetMapping("/resumen")
	public ResumenPaciente resumen(Principal p) {
		return service.resumen(p.getName());
	}

	@PutMapping("/ficha")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void ficha(Principal p, @Valid @RequestBody Solicitudes.Ficha datos) {
		service.guardarFicha(p.getName(), datos);
	}

	@GetMapping("/horarios")
	public List<HorarioVista> horarios() {
		return service.horariosDisponibles();
	}

	@GetMapping("/citas")
	public List<CitaVista> citas(Principal p) {
		return service.citas(p.getName());
	}

	@PostMapping("/citas")
	@ResponseStatus(HttpStatus.CREATED)
	public void reservar(Principal p, @Valid @RequestBody Solicitudes.Reserva datos) {
		service.reservar(p.getName(), datos);
	}

	@PatchMapping("/citas/{id}/cancelar")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void cancelar(Principal p, @PathVariable Integer id) {
		service.cancelar(p.getName(), id);
	}

	@GetMapping("/citas/{id}/pago")
	public Pagable datosPago(Principal p, @PathVariable Integer id) {
		return service.datosPago(p.getName(), id);
	}

	@PostMapping("/citas/{id}/pago")
	@ResponseStatus(HttpStatus.CREATED)
	public void pagar(Principal p, @PathVariable Integer id, @Valid @RequestBody Solicitudes.PagoNuevo datos) {
		service.pagar(p.getName(), id, datos.metodoPago());
	}

	@GetMapping("/citas/{id}/horarios")
	public List<HorarioVista> horariosReprogramar(Principal p, @PathVariable Integer id) {
		return service.horariosParaReprogramar(p.getName(), id);
	}

	@PutMapping("/citas/{id}/horario")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void reprogramar(Principal p, @PathVariable Integer id, @Valid @RequestBody Solicitudes.CambioHorario datos) {
		service.reprogramar(p.getName(), id, datos.idHorario());
	}

	@GetMapping("/citas/{id}/historial")
	public HistorialVista historial(Principal p, @PathVariable Integer id) {
		return service.historial(p.getName(), id);
	}

	@GetMapping("/estado-cuenta")
	public EstadoCuenta estadoCuenta(Principal p) {
		return service.estadoCuenta(p.getName());
	}

	@GetMapping("/medicos")
	public List<MedicoVista> medicos() {
		return service.medicosActivos();
	}

	@PostMapping("/donaciones")
	@ResponseStatus(HttpStatus.CREATED)
	public void donar(Principal p, @Valid @RequestBody Solicitudes.DonacionNueva datos) {
		service.donar(p.getName(), datos);
	}

}
