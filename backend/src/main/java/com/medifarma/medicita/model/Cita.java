package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_cita")
@Data
public class Cita {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_cita")
	private Integer id;

	@Column(name = "motivo", nullable = false)
	private String motivo;

	@Column(name = "estado", nullable = false)
	private String estado;

	@Column(name = "fecha_registro", nullable = false)
	private LocalDateTime fechaRegistro = LocalDateTime.now();

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_paciente")
	private Paciente paciente;

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_horario")
	private Horario horario;
}
