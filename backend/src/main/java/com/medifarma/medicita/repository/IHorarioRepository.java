package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.time.LocalDate;

import com.medifarma.medicita.model.Horario;

public interface IHorarioRepository extends JpaRepository<Horario, Integer> {

	// Turnos de hoy en adelante, de médicos activos y sin una cita vigente
	@Query("""
			SELECT h FROM Horario h
			WHERE h.fecha >= :hoy AND h.medico.usuario.estado = 'A'
			AND NOT EXISTS (SELECT c FROM Cita c WHERE c.horario = h AND c.estado <> 'CANCELADA')
			ORDER BY h.fecha, h.horaInicio
			""")
	List<Horario> disponibles(LocalDate hoy);

	List<Horario> findByMedicoIdAndFecha(Integer idMedico, LocalDate fecha);

	@Query("SELECT h FROM Horario h WHERE h.fecha < :hoy AND NOT EXISTS (SELECT c FROM Cita c WHERE c.horario = h)")
	List<Horario> vencidosSinCita(LocalDate hoy);
}
