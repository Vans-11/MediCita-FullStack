package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

import com.medifarma.medicita.model.Donacion;

public interface IDonacionRepository extends JpaRepository<Donacion, Integer> {

	// Donaciones recibidas por un médico
	List<Donacion> findByMedicoIdOrderByFechaDonacionDesc(Integer idUsuario);

	// Donaciones hechas por un paciente
	List<Donacion> findByDonanteId(Integer idUsuario);

	@Query("""
			SELECT d.medico.nombre, d.medico.apellido, SUM(d.monto) FROM Donacion d
			GROUP BY d.medico.id, d.medico.nombre, d.medico.apellido ORDER BY SUM(d.monto) DESC
			""")
	List<Object[]> rankingMedicos();
}
