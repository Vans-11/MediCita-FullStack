package com.medifarma.medicita.seguridad;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.medifarma.medicita.model.Usuario;
import com.medifarma.medicita.repository.IUsuarioRepository;

import lombok.RequiredArgsConstructor;

// Spring Security usa esta clase para validar usuario y clave contra tb_usuario
@Service
@RequiredArgsConstructor
public class UsuarioDetailsService implements UserDetailsService {

	private final IUsuarioRepository repoUsuario;

	@Override
	public UserDetails loadUserByUsername(String username) {
		Usuario u = repoUsuario.findByUsername(username)
				.orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
		return User.withUsername(u.getUsername())
				.password(u.getPassword())
				.roles(u.getRol())
				.disabled(!"A".equals(u.getEstado()))
				.build();
	}
}
