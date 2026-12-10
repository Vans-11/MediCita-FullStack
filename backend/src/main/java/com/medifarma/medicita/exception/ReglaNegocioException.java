package com.medifarma.medicita.exception;

import org.springframework.http.HttpStatus;

import lombok.Getter;

/** Error esperado (validación, permiso, no encontrado) que se devuelve al frontend. */
@Getter
public class ReglaNegocioException extends RuntimeException {

	private final HttpStatus status;

	public ReglaNegocioException(String mensaje) {
		this(HttpStatus.BAD_REQUEST, mensaje);
	}

	public ReglaNegocioException(HttpStatus status, String mensaje) {
		super(mensaje);
		this.status = status;
	}

	public static ReglaNegocioException noEncontrado(String que) {
		return new ReglaNegocioException(HttpStatus.NOT_FOUND, que + " no existe");
	}
}
