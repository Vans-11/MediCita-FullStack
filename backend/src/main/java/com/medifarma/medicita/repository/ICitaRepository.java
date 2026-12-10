package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Collection;

import com.medifarma.medicita.model.Cita;

public interface ICitaRepository extends JpaRepository<Cita, Integer> {

	List<Cita> findByPacienteUsuarioIdOrderByHorarioFechaDesc(Integer idUsuario);

	List<Cita> findByHorarioMedicoIdAndEstadoInOrderByHorarioFechaAscHorarioHoraInicioAsc(Integer idMedico,
			Collection<String> estados);

	boolean existsByHorarioIdAndEstadoNot(Integer idHorario, String estado);

	@Query("SELECT c.horario.medico.especialidad.nombre, COUNT(c) FROM Cita c GROUP BY c.horario.medico.especialidad.nombre ORDER BY COUNT(c) DESC")
	List<Object[]> rankingEspecialidades();

	@Query("""
			SELECT c.horario.medico.usuario.nombre, c.horario.medico.usuario.apellido, COUNT(c) FROM Cita c
			WHERE c.estado = 'ATENDIDA'
			GROUP BY c.horario.medico.usuario.id, c.horario.medico.usuario.nombre, c.horario.medico.usuario.apellido
			ORDER BY COUNT(c) DESC
			""")
	List<Object[]> rankingMedicosAtenciones();
}
