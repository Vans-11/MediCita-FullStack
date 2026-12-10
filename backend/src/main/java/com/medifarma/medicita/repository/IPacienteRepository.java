package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.medifarma.medicita.model.Paciente;

public interface IPacienteRepository extends JpaRepository<Paciente, Integer> {

	Optional<Paciente> findByUsuarioId(Integer idUsuario);
}
