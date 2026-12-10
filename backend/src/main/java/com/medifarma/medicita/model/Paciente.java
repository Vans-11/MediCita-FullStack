package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "tb_paciente")
@Data
public class Paciente {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_paciente")
	private Integer id;

	@Column(name = "fecha_nacimiento", nullable = false)
	private LocalDate fechaNacimiento;

	@Column(name = "sexo", nullable = false)
	private String sexo;

	@Column(name = "direccion", nullable = false)
	private String direccion;

	@OneToOne(optional = false)
	@JoinColumn(name = "id_usuario")
	private Usuario usuario;
}
