package com.medifarma.medicita.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "tb_usuario")
@Data
public class Usuario {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_usuario")
	private Integer id;

	@Column(name = "nombre", nullable = false)
	private String nombre;

	@Column(name = "apellido", nullable = false)
	private String apellido;

	@Column(name = "dni", nullable = false)
	private String dni;

	@Column(name = "email", nullable = false)
	private String email;

	@Column(name = "telefono", nullable = false)
	private String telefono;

	@Column(name = "username", nullable = false)
	private String username;

	@com.fasterxml.jackson.annotation.JsonIgnore
	@Column(name = "password", nullable = false)
	private String password;

	@Column(name = "rol", nullable = false)
	private String rol;

	@Column(name = "estado", nullable = false)
	private String estado = "A";
}
