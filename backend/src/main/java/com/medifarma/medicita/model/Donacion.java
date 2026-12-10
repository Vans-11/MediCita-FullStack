package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tb_donacion")
@Data
public class Donacion {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_donacion")
	private Integer id;

	@Column(name = "monto", nullable = false)
	private BigDecimal monto;

	@Column(name = "metodo_pago", nullable = false)
	private String metodoPago;

	@Column(name = "fecha_donacion", nullable = false)
	private LocalDateTime fechaDonacion = LocalDateTime.now();

	@Column(name = "mensaje")
	private String mensaje;

	@ManyToOne(optional = true)
	@JoinColumn(name = "id_usuario")
	private Usuario medico;

	@ManyToOne(optional = true)
	@JoinColumn(name = "id_donante")
	private Usuario donante;
}
