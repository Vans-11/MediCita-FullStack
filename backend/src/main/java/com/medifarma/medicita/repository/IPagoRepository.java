package com.medifarma.medicita.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.time.LocalDateTime;

import com.medifarma.medicita.model.Pago;

public interface IPagoRepository extends JpaRepository<Pago, Integer> {

	List<Pago> findByFechaPagoBetweenOrderByFechaPagoDesc(LocalDateTime inicio, LocalDateTime fin);

	List<Pago> findByCitaPacienteUsuarioId(Integer idUsuario);
}
