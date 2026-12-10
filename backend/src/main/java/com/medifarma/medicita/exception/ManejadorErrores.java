package com.medifarma.medicita.exception;

import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Todos los errores llegan a Angular como { "mensaje": "..." }
@RestControllerAdvice
public class ManejadorErrores {

	@ExceptionHandler(ReglaNegocioException.class)
	public ResponseEntity<Map<String, String>> regla(ReglaNegocioException e) {
		return respuesta(e.getStatus(), e.getMessage());
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, String>> validacion(MethodArgumentNotValidException e) {
		var error = e.getBindingResult().getFieldErrors().get(0);
		return respuesta(HttpStatus.BAD_REQUEST, error.getField() + ": " + error.getDefaultMessage());
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<Map<String, String>> formato(HttpMessageNotReadableException e) {
		return respuesta(HttpStatus.BAD_REQUEST, "Los datos enviados no tienen el formato correcto");
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, String>> duplicado(DataIntegrityViolationException e) {
		return respuesta(HttpStatus.CONFLICT, "El dato ya existe o está relacionado con otro registro");
	}

	private ResponseEntity<Map<String, String>> respuesta(HttpStatus status, String mensaje) {
		return ResponseEntity.status(status).body(Map.of("mensaje", mensaje));
	}
}
