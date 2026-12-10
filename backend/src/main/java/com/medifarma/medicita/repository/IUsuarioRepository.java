package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.medifarma.medicita.model.Usuario;

public interface IUsuarioRepository extends JpaRepository<Usuario, Integer> {

	Optional<Usuario> findByUsername(String username);

	boolean existsByUsername(String username);

	boolean existsByEmail(String email);

	boolean existsByDni(String dni);
}
