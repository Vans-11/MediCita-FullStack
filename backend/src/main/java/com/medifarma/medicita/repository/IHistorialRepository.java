package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

import com.medifarma.medicita.model.Historial;

public interface IHistorialRepository extends JpaRepository<Historial, Integer> {

	Optional<Historial> findByCitaId(Integer idCita);

	List<Historial> findByCitaPacienteIdOrderByCitaHorarioFechaDesc(Integer idPaciente);

	List<Historial> findByCitaHorarioMedicoIdAndCitaPacienteIdOrderByCitaHorarioFechaDesc(Integer idMedico,
			Integer idPaciente);
}
