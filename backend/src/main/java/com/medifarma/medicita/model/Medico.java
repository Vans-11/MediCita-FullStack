package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tb_medico")
@Data
public class Medico {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_medico")
	private Integer id;

	@Column(name = "cmp", nullable = false)
	private String cmp;

	@OneToOne(optional = false)
	@JoinColumn(name = "id_usuario")
	private Usuario usuario;

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_especialidad")
	private Especialidad especialidad;
}
