package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tb_especialidad")
@Data
public class Especialidad {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_especialidad")
	private Integer id;

	@Column(name = "nombre", nullable = false)
	private String nombre;

	@Column(name = "estado", nullable = false)
	private String estado = "A";
}
