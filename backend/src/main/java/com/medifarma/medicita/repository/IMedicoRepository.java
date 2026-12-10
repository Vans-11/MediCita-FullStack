package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.medifarma.medicita.model.Medico;

public interface IMedicoRepository extends JpaRepository<Medico, Integer> {

	Optional<Medico> findByUsuarioId(Integer idUsuario);

	boolean existsByCmp(String cmp);
}
