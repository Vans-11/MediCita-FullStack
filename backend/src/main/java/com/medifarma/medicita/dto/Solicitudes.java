package com.medifarma.medicita.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

/** Datos que Angular envía al backend, con sus validaciones. */
public final class Solicitudes {

	private Solicitudes() {
	}

	public record Registro(@NotBlank String nombre, @NotBlank String apellido,
			@Pattern(regexp = "\\d{8}", message = "debe tener 8 dígitos") String dni,
			@NotBlank @Email String email,
			@Pattern(regexp = "\\d{9}", message = "debe tener 9 dígitos") String telefono,
			@NotBlank String username,
			@NotBlank @Size(min = 8, message = "mínimo 8 caracteres") String password) {
	}

	public record NuevoMedico(@Valid @NotNull Registro usuario, @NotBlank String cmp, @NotNull Integer idEspecialidad) {
	}

	public record NuevaEspecialidad(@NotBlank String nombre) {
	}

	public record CambioPassword(@NotBlank @Size(min = 8, message = "mínimo 8 caracteres") String password) {
	}

	public record GenerarHorarios(@NotNull Integer idMedico, @NotNull LocalDate fechaInicio,
			@NotNull LocalDate fechaFin, @NotNull LocalTime horaInicio, @NotNull LocalTime horaFin,
			@Min(10) @Max(120) int intervalo) {
	}

	public record Ficha(@NotNull @Past LocalDate fechaNacimiento,
			@Pattern(regexp = "[MFO]") @NotNull String sexo, @NotBlank String direccion) {
	}

	public record Reserva(@NotNull Integer idHorario, @NotBlank @Size(max = 250) String motivo) {
	}

	public record CambioHorario(@NotNull Integer idHorario) {
	}

	public record PagoNuevo(@NotNull @Pattern(regexp = "TARJETA|YAPE|PLIN") String metodoPago) {
	}

	public record DonacionNueva(@NotNull Integer idMedico,
			@NotNull @DecimalMin("1.00") @DecimalMax("99999.00") BigDecimal monto,
			@NotNull @Pattern(regexp = "TARJETA|YAPE|PLIN|EFECTIVO") String metodoPago,
			@Size(max = 150) String mensaje) {
	}

	public record Contacto(@NotNull @Pattern(regexp = "\\d{9}", message = "debe tener 9 dígitos") String telefono,
			@NotBlank @Email String email) {
	}

	// password vacío = no cambiar la clave
	public record Ajustes(@NotBlank String nombre, @NotBlank String apellido, @NotBlank String username,
			String password, @NotBlank String cmp, @NotNull Integer idEspecialidad) {
	}

	public record RecetaDatos(Integer id, @NotBlank String medicamento, @NotBlank String dosis,
			@NotBlank String frecuencia, @NotBlank String duracion) {
	}

	public record Atencion(@NotBlank String diagnostico, @NotBlank String tratamiento, String observaciones,
			@NotNull List<@Valid RecetaDatos> recetas) {
	}
}
