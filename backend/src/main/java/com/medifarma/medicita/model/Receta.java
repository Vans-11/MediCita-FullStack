package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tb_receta")
@Data
public class Receta {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_receta")
	private Integer id;

	@Column(name = "medicamento", nullable = false)
	private String medicamento;

	@Column(name = "dosis", nullable = false)
	private String dosis;

	@Column(name = "frecuencia", nullable = false)
	private String frecuencia;

	@Column(name = "duracion", nullable = false)
	private String duracion;

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_historial")
	private Historial historial;
}
