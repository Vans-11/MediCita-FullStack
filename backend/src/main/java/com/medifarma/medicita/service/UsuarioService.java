package com.medifarma.medicita.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.medifarma.medicita.dto.Solicitudes;
import com.medifarma.medicita.exception.ReglaNegocioException;
import com.medifarma.medicita.model.Usuario;
import com.medifarma.medicita.repository.IUsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioService {

	private final IUsuarioRepository repoUsuario;
	private final PasswordEncoder passwordEncoder;

	public Usuario porUsername(String username) {
		return repoUsuario.findByUsername(username)
				.orElseThrow(() -> ReglaNegocioException.noEncontrado("El usuario"));
	}

	// El rol lo decide el servidor: nadie puede registrarse como ADMIN
	@Transactional
	public Usuario crear(Solicitudes.Registro datos, String rol) {
		String username = datos.username().trim().toLowerCase();
		String email = datos.email().trim().toLowerCase();
		if (repoUsuario.existsByUsername(username)) {
			throw new ReglaNegocioException("El nombre de usuario ya está en uso");
		}
		if (repoUsuario.existsByEmail(email)) {
			throw new ReglaNegocioException("El correo ya está en uso");
		}
		if (repoUsuario.existsByDni(datos.dni())) {
			throw new ReglaNegocioException("El DNI ya está registrado");
		}
		Usuario u = new Usuario();
		u.setNombre(datos.nombre().trim());
		u.setApellido(datos.apellido().trim());
		u.setDni(datos.dni());
		u.setEmail(email);
		u.setTelefono(datos.telefono());
		u.setUsername(username);
		u.setPassword(passwordEncoder.encode(datos.password()));
		u.setRol(rol);
		return repoUsuario.save(u);
	}

	public void cambiarPassword(Usuario u, String nueva) {
		u.setPassword(passwordEncoder.encode(nueva));
		repoUsuario.save(u);
	}

	public void alternarEstado(Usuario u) {
		u.setEstado("A".equals(u.getEstado()) ? "I" : "A");
		repoUsuario.save(u);
	}
}
