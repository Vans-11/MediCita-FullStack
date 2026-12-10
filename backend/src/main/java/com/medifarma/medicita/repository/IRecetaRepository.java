package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

import com.medifarma.medicita.model.Receta;

public interface IRecetaRepository extends JpaRepository<Receta, Integer> {

	List<Receta> findByHistorialId(Integer idHistorial);

	@Query("SELECT r.medicamento, COUNT(r) FROM Receta r GROUP BY r.medicamento ORDER BY COUNT(r) DESC")
	List<Object[]> rankingMedicamentos();

	@Query("""
			SELECT r.medicamento, r.dosis, r.frecuencia, r.duracion, COUNT(r) FROM Receta r
			WHERE r.historial.cita.horario.medico.id = :idMedico
			GROUP BY r.medicamento, r.dosis, r.frecuencia, r.duracion
			ORDER BY COUNT(r) DESC
			""")
	List<Object[]> masUsadasPorMedico(Integer idMedico);
}
