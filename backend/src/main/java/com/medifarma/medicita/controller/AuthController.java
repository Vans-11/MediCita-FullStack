package com.medifarma.medicita.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.medifarma.medicita.dto.Respuestas.*;
import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.model.Usuario;
import com.medifarma.medicita.repository.IMedicoRepository;
import com.medifarma.medicita.service.UsuarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

	private final UsuarioService usuarioService;
	private final IMedicoRepository repoMedico;

	@PostMapping("/registrar")
	@ResponseStatus(HttpStatus.CREATED)
	public Map<String, String> registrar(@Valid @RequestBody Solicitudes.Registro datos) {
		usuarioService.crear(datos, "PACIENTE");
		return Map.of("mensaje", "Registro exitoso");
	}

	// El login es HTTP Basic: si las credenciales son correctas se llega aquí
	@GetMapping("/yo")
	public Sesion yo(Principal p) {
		Usuario u = usuarioService.porUsername(p.getName());
		String especialidad = repoMedico.findByUsuarioId(u.getId())
				.map(me -> me.getEspecialidad().getNombre()).orElse(null);
		return new Sesion(u.getId(), u.getNombre(), u.getApellido(), u.getUsername(), u.getRol(), especialidad);
	}

}
