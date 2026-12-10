package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tb_pago")
@Data
public class Pago {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_pago")
	private Integer id;

	@Column(name = "monto", nullable = false)
	private BigDecimal monto;

	@Column(name = "metodo_pago", nullable = false)
	private String metodoPago;

	@Column(name = "fecha_pago", nullable = false)
	private LocalDateTime fechaPago = LocalDateTime.now();

	@OneToOne(optional = false)
	@JoinColumn(name = "id_cita")
	private Cita cita;
}
