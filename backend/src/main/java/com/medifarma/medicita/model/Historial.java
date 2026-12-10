package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tb_historial")
@Data
public class Historial {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_historial")
	private Integer id;

	@Column(name = "diagnostico", nullable = false)
	private String diagnostico;

	@Column(name = "tratamiento", nullable = false)
	private String tratamiento;

	@Column(name = "observaciones")
	private String observaciones;

	@OneToOne(optional = false)
	@JoinColumn(name = "id_cita")
	private Cita cita;
}
