package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medifarma.medicita.model.Especialidad;

public interface IEspecialidadRepository extends JpaRepository<Especialidad, Integer> {

	boolean existsByNombreIgnoreCase(String nombre);
}
