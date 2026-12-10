-- MediCita - versión MySQL 8 (convertida desde SQL Server)
-- Ejecutar completo en MySQL Workbench. BORRA y vuelve a crear la base.
DROP DATABASE IF EXISTS medicita;
CREATE DATABASE medicita CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medicita;

CREATE TABLE tb_usuario(
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni CHAR(8) NOT NULL UNIQUE,
    email VARCHAR(200) NOT NULL UNIQUE,
    telefono CHAR(9) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,   -- hash BCrypt
    rol VARCHAR(20) NOT NULL,
    estado CHAR(1) NOT NULL DEFAULT 'A',
    CONSTRAINT ck_usuario_rol CHECK (rol IN ('PACIENTE','MEDICO','ADMIN')),
    CONSTRAINT ck_usuario_estado CHECK (estado IN ('A','I'))
);

CREATE TABLE tb_especialidad(
    id_especialidad INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    estado CHAR(1) NOT NULL DEFAULT 'A',
    CONSTRAINT ck_especialidad_estado CHECK (estado IN ('A','I'))
);

CREATE TABLE tb_medico(
    id_medico INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    cmp VARCHAR(20) NOT NULL UNIQUE,
    id_especialidad INT NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES tb_usuario(id_usuario),
    FOREIGN KEY (id_especialidad) REFERENCES tb_especialidad(id_especialidad)
);

CREATE TABLE tb_paciente(
    id_paciente INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    fecha_nacimiento DATE NOT NULL,
    sexo CHAR(1) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES tb_usuario(id_usuario),
    CONSTRAINT ck_paciente_sexo CHECK (sexo IN ('M','F','O'))
);

CREATE TABLE tb_horario(
    id_horario INT AUTO_INCREMENT PRIMARY KEY,
    id_medico INT NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    FOREIGN KEY (id_medico) REFERENCES tb_medico(id_medico),
    CONSTRAINT ck_horario_horas CHECK (hora_inicio < hora_fin)
);

CREATE TABLE tb_cita(
    id_cita INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_horario INT NOT NULL,
    motivo VARCHAR(250) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_paciente) REFERENCES tb_paciente(id_paciente),
    FOREIGN KEY (id_horario) REFERENCES tb_horario(id_horario),
    CONSTRAINT ck_cita_estado CHECK (estado IN ('PENDIENTE','RESERVA','CANCELADA','ATENDIDA','AUSENTE'))
);

CREATE TABLE tb_historial(
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    id_cita INT NOT NULL UNIQUE,
    diagnostico TEXT NOT NULL,
    tratamiento TEXT NOT NULL,
    observaciones TEXT NULL,
    FOREIGN KEY (id_cita) REFERENCES tb_cita(id_cita)
);

CREATE TABLE tb_receta(
    id_receta INT AUTO_INCREMENT PRIMARY KEY,
    id_historial INT NOT NULL,
    medicamento VARCHAR(100) NOT NULL,
    dosis VARCHAR(100) NOT NULL,
    frecuencia VARCHAR(100) NOT NULL,
    duracion VARCHAR(100) NOT NULL,
    FOREIGN KEY (id_historial) REFERENCES tb_historial(id_historial)
);

CREATE TABLE tb_pago(
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_cita INT NOT NULL UNIQUE,
    monto DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL,
    fecha_pago DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_cita) REFERENCES tb_cita(id_cita),
    CONSTRAINT ck_pago_monto CHECK (monto >= 0)
);

-- id_usuario = médico que RECIBE; id_donante = paciente que dona
CREATE TABLE tb_donacion(
    id_donacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NULL,
    id_donante INT NULL,
    monto DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL,
    fecha_donacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    mensaje VARCHAR(250) NULL,
    FOREIGN KEY (id_usuario) REFERENCES tb_usuario(id_usuario),
    FOREIGN KEY (id_donante) REFERENCES tb_usuario(id_usuario),
    CONSTRAINT ck_donacion_monto CHECK (monto > 0)
);


-- Todos los usuarios de prueba entran con la clave 1234

INSERT INTO tb_usuario (nombre, apellido, dni, email, telefono, username, password, rol, estado) VALUES
('Carlos',  'Admin',    '11111111', 'admin1@medicita.com',  '999111222', 'admin01',    '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'ADMIN',    'A'),
('Laura',   'AdminDos', '22222222', 'admin2@medicita.com',  '999222333', 'admin02',    '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'ADMIN',    'A'),
('Roberto', 'Gomez',    '33333333', 'rgomez@medicita.com',  '988333444', 'rgomez_med', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Maria',   'Salas',    '44444444', 'msalas@medicita.com',  '988444555', 'msalas_med', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Jorge',   'Perez',    '55555555', 'jperez@medicita.com',  '988555666', 'jperez_med', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Ana',     'Torres',   '66666666', 'atorres@medicita.com', '988666777', 'atorres_med','$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Diego',   'Luna',     '71111111', 'dluna@medicita.com',   '988777888', 'dluna_med',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Lucia',   'Mendez',   '72222222', 'lmendez@medicita.com', '988888999', 'lmendez_med','$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Hugo',    'Rios',     '73333333', 'hrios@medicita.com',   '988999000', 'hrios_med',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Carmen',  'Vega',     '74444444', 'cvega@medicita.com',   '988000111', 'cvega_med',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Raul',    'Soto',     '75555555', 'rsoto@medicita.com',   '988111222', 'rsoto_med',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Diana',   'Cruz',     '76666666', 'dcruz@medicita.com',   '988222333', 'dcruz_med',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'MEDICO',   'A'),
('Luis',    'Ramirez',  '77777777', 'lramirez@gmail.com',   '977777888', 'luis_pac',   '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Elena',   'Vargas',   '88888888', 'evargas@gmail.com',    '977888999', 'elena_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Pedro',   'Castillo', '99999999', 'pcastillo@gmail.com',  '977999000', 'pedro_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Sofia',   'Rojas',    '10101010', 'srojas@gmail.com',     '977000111', 'sofia_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Miguel',  'Leon',     '20202020', 'mleon@gmail.com',      '977111222', 'miguel_pac', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Julia',   'Paz',      '30303030', 'jpaz@gmail.com',       '977222333', 'julia_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Andres',  'Sosa',     '40404040', 'asosa@gmail.com',      '977333444', 'andres_pac', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Valeria', 'Rios',     '50505050', 'vrios@gmail.com',      '977444555', 'valeria_pac','$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Mateo',   'Lazo',     '60606060', 'mlazo@gmail.com',      '977555666', 'mateo_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Rosa',    'Cueva',    '70707070', 'rcueva@gmail.com',     '977666777', 'rosa_pac',   '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Martin',  'Silva',    '80808080', 'msilva@gmail.com',     '977777000', 'martin_pac', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Paula',   'Diaz',     '90909090', 'pdiaz@gmail.com',      '977888111', 'paula_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Kevin',   'Mora',     '12121212', 'kmora@gmail.com',      '977999222', 'kevin_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Clara',   'Ruiz',     '13131313', 'cruiz@gmail.com',      '977000333', 'clara_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Tomas',   'Nieto',    '14141414', 'tnieto@gmail.com',     '977111444', 'tomas_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Monica',  'Solis',    '15151515', 'msolis@gmail.com',     '977222555', 'monica_pac', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Javier',  'Cortes',   '16161616', 'jcortes@gmail.com',    '977333666', 'javier_pac', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Camila',  'Vera',     '17171717', 'cvera@gmail.com',      '977444777', 'camila_pac', '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Oscar',   'Ortiz',    '18181818', 'oortiz@gmail.com',     '977555888', 'oscar_pac',  '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A'),
('Luz',     'Gallo',    '19191919', 'lgallo@gmail.com',     '977666999', 'luz_pac',    '$2a$10$.RDQG6hhUbzjQpQRbiFmquS0Gmb8vw4DR32P1RnBvUAb8JiGSGkL.', 'PACIENTE', 'A');

INSERT INTO tb_especialidad (nombre, estado) VALUES
('Medicina General', 'A'), ('Pediatria', 'A'), ('Cardiologia', 'A'), ('Dermatologia', 'A'), ('Neurologia', 'A'),
('Traumatologia', 'A'), ('Ginecologia', 'A'), ('Oftalmologia', 'A'), ('Psiquiatria', 'A'), ('Urologia', 'A');

INSERT INTO tb_medico (id_usuario, cmp, id_especialidad) VALUES
(3, 'CMP-1001', 1), (4, 'CMP-2002', 2), (5, 'CMP-3003', 3), (6, 'CMP-4004', 4), (7, 'CMP-5005', 5),
(8, 'CMP-6006', 6), (9, 'CMP-7007', 7), (10,'CMP-8008', 8), (11,'CMP-9009', 9), (12,'CMP-1010', 10);

INSERT INTO tb_paciente (id_usuario, fecha_nacimiento, sexo, direccion) VALUES
(13, '1990-05-15', 'M', 'Av. Las Flores 123, Lima'), (14, '1985-08-22', 'F', 'Calle Los Pinos 456, Lima'),
(15, '1995-11-10', 'M', 'Jr. Huancayo 789, Lima'),   (16, '1998-02-28', 'F', 'Av. Arequipa 1010, Lima'),
(17, '1980-12-05', 'M', 'Ca. Las Begonias 202, Lima'),(18, '1992-07-14', 'F', 'Av. Brasil 333, Lima'),
(19, '1975-03-30', 'M', 'Jr. de la Union 444, Lima'), (20, '2005-09-12', 'F', 'Calle Tarata 555, Lima'),
(21, '2015-01-20', 'M', 'Av. La Marina 666, Lima'),   (22, '1960-06-18', 'F', 'Jr. Bolognesi 777, Lima'),
(23, '1988-10-25', 'M', 'Ca. Grau 888, Lima'),        (24, '2000-04-05', 'F', 'Av. Tacna 999, Lima'),
(25, '1999-08-08', 'M', 'Jr. Lampa 111, Lima'),       (26, '1970-11-11', 'F', 'Ca. Cuzco 222, Lima'),
(27, '1982-12-24', 'M', 'Av. Salaverry 100, Lima'),   (28, '1991-03-14', 'F', 'Jr. Ancash 333, Lima'),
(29, '1989-09-09', 'M', 'Av. Wilson 444, Lima'),      (30, '2002-05-16', 'F', 'Ca. Libertad 555, Lima'),
(31, '1978-01-30', 'M', 'Av. Abancay 666, Lima'),     (32, '1997-12-12', 'F', 'Jr. Ica 777, Lima');

-- Las fechas son relativas al día en que ejecutas el script
INSERT INTO tb_horario (id_medico, fecha, hora_inicio, hora_fin) VALUES
(1, DATE_ADD(CURDATE(), INTERVAL -30 DAY), '08:00', '08:30'),
(1, DATE_ADD(CURDATE(), INTERVAL -29 DAY), '09:00', '09:30'),
(2, DATE_ADD(CURDATE(), INTERVAL -28 DAY), '10:00', '10:30'),
(3, DATE_ADD(CURDATE(), INTERVAL -27 DAY), '11:00', '11:30'),
(4, DATE_ADD(CURDATE(), INTERVAL -26 DAY), '14:00', '14:30'),
(5, DATE_ADD(CURDATE(), INTERVAL -25 DAY), '15:00', '15:30'),
(6, DATE_ADD(CURDATE(), INTERVAL -24 DAY), '16:00', '16:30'),
(7, DATE_ADD(CURDATE(), INTERVAL -23 DAY), '08:30', '09:00'),
(8, DATE_ADD(CURDATE(), INTERVAL -22 DAY), '09:30', '10:00'),
(9, DATE_ADD(CURDATE(), INTERVAL -21 DAY), '10:30', '11:00'),
(10, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '11:30', '12:00'),
(1, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '14:30', '15:00'),
(2, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '15:30', '16:00'),
(3, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '16:30', '17:00'),
(4, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '08:00', '08:30'),
(5, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '09:00', '09:30'),
(6, DATE_ADD(CURDATE(), INTERVAL 8 DAY), '10:00', '10:30'),
(7, DATE_ADD(CURDATE(), INTERVAL 9 DAY), '11:00', '11:30'),
(8, DATE_ADD(CURDATE(), INTERVAL 10 DAY), '14:00', '14:30'),
(9, DATE_ADD(CURDATE(), INTERVAL 11 DAY), '15:00', '15:30'),
(1, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '08:00', '08:30'),
(1, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '08:30', '09:00'),
(1, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '09:00', '09:30'),
(1, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '08:00', '08:30'),
(1, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '08:30', '09:00'),
(2, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '10:00', '10:30'),
(2, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '10:30', '11:00'),
(2, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '10:00', '10:30'),
(2, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '10:30', '11:00'),
(3, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '11:00', '11:30'),
(3, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '11:30', '12:00'),
(3, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '11:00', '11:30'),
(4, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '14:00', '14:30'),
(4, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '14:30', '15:00'),
(4, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '14:00', '14:30'),
(5, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '15:00', '15:30'),
(5, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '15:30', '16:00'),
(5, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '15:00', '15:30'),
(6, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '16:00', '16:30'),
(6, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '16:30', '17:00'),
(6, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '16:00', '16:30'),
(7, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '08:00', '08:30'),
(7, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '08:30', '09:00'),
(7, DATE_ADD(CURDATE(), INTERVAL 8 DAY), '08:00', '08:30'),
(8, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '09:00', '09:30'),
(8, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '09:30', '10:00'),
(8, DATE_ADD(CURDATE(), INTERVAL 8 DAY), '09:00', '09:30'),
(9, DATE_ADD(CURDATE(), INTERVAL 9 DAY), '10:00', '10:30'),
(9, DATE_ADD(CURDATE(), INTERVAL 9 DAY), '10:30', '11:00'),
(9, DATE_ADD(CURDATE(), INTERVAL 10 DAY), '10:00', '10:30'),
(10, DATE_ADD(CURDATE(), INTERVAL 9 DAY), '11:00', '11:30'),
(10, DATE_ADD(CURDATE(), INTERVAL 9 DAY), '11:30', '12:00'),
(10, DATE_ADD(CURDATE(), INTERVAL 10 DAY), '11:00', '11:30'),
(1, DATE_ADD(CURDATE(), INTERVAL 11 DAY), '08:00', '08:30'),
(2, DATE_ADD(CURDATE(), INTERVAL 11 DAY), '10:00', '10:30'),
(3, DATE_ADD(CURDATE(), INTERVAL 11 DAY), '11:00', '11:30'),
(4, DATE_ADD(CURDATE(), INTERVAL 12 DAY), '14:00', '14:30'),
(5, DATE_ADD(CURDATE(), INTERVAL 12 DAY), '15:00', '15:30'),
(6, DATE_ADD(CURDATE(), INTERVAL 12 DAY), '16:00', '16:30'),
(7, DATE_ADD(CURDATE(), INTERVAL 13 DAY), '08:00', '08:30');

INSERT INTO tb_cita (id_paciente, id_horario, motivo, estado) VALUES
(1, 1,  'Dolor de cabeza constante', 'ATENDIDA'),
(2, 2,  'Chequeo de rutina', 'ATENDIDA'),
(3, 3,  'Fiebre en el menor', 'ATENDIDA'),
(4, 4,  'Palpitaciones rápidas', 'ATENDIDA'),
(5, 5,  'Alergia en los brazos', 'ATENDIDA'),
(6, 6,  'Migrañas con aura', 'ATENDIDA'),
(7, 7,  'Dolor de rodilla aguda', 'ATENDIDA'),
(8, 8,  'Control de embarazo', 'ATENDIDA'),
(9, 9,  'Visión borrosa repentina', 'ATENDIDA'),
(10,10, 'Ataques de ansiedad', 'ATENDIDA'),
(11,11, 'Chequeo urológico anual', 'PENDIENTE'), -- <-- ¡PENDIENTE PARA PAGAR!
(12,12, 'Dolor estomacal severo', 'PENDIENTE'),  -- <-- ¡PENDIENTE PARA PAGAR!
(13,13, 'Control de peso', 'RESERVA'),
(1, 14, 'Cita de seguimiento', 'RESERVA'),
(15,15, 'Lunares sospechosos', 'RESERVA'),
(16,16, 'Adormecimiento facial', 'RESERVA'),
(17,17, 'Fisura en el tobillo', 'CANCELADA'),
(18,18, 'Resultados de Papanicolaou', 'CANCELADA'),
(19,19, 'Renovación de lentes', 'CANCELADA'),
(20,20, 'Insomnio crónico', 'CANCELADA');

INSERT INTO tb_historial (id_cita, diagnostico, tratamiento, observaciones) VALUES
(1,  'Cefalea tensional severa', 'Analgésicos y descanso', 'El paciente refiere estrés laboral excesivo.'),
(2,  'Paciente sano', 'Vitaminas preventivas', 'Mantener dieta balanceada.'),
(3,  'Infección de garganta leve', 'Mucha hidratación y antipiréticos', 'Si la fiebre no baja en 3 días, volver.'),
(4,  'Arritmia benigna', 'Chequeo cardiológico en 6 meses', 'Evitar consumo de cafeína y bebidas energéticas.'),
(5,  'Dermatitis por contacto', 'Aplicación de corticosteroide local', 'No usar jabones perfumados.'),
(6,  'Migraña crónica', 'Medicamentos preventivos diarios', 'Dormir en cuarto oscuro durante la crisis.'),
(7,  'Esguince grado 1', 'Reposo y hielo local', 'Usar rodillera por 2 semanas.'),
(8,  'Embarazo de 12 semanas', 'Control prenatal regular', 'Todo en orden. Tomar ácido fólico.'),
(9,  'Miopía leve', 'Uso de lentes de descanso', 'No frotarse los ojos.'),
(10, 'Ansiedad generalizada', 'Terapia psicológica y medicación', 'Asistir a la próxima sesión de terapia obligatoriamente.');

INSERT INTO tb_receta (id_historial, medicamento, dosis, frecuencia, duracion) VALUES
(1, 'Paracetamol 500mg', '1 tableta', 'Cada 8 horas', '3 días'),
(1, 'Ibuprofeno 400mg', '1 tableta', 'Cada 12 horas', '5 días'),
(1, 'Complejo B', '1 cápsula', 'Cada mañana', '15 días'),
(3, 'Amoxicilina 500mg', '1 cucharada', 'Cada 8 horas', '7 días'),
(3, 'Ibuprofeno jarabe', '1 cucharadita', 'Condicional a la fiebre', '3 días'),
(5, 'Hidrocortisona Crema 1%', 'Aplicar capa fina', 'Cada 12 horas', '7 días'),
(6, 'Ergotamina', '1 pastilla', 'En caso de crisis', 'Condicional'),
(6, 'Naproxeno', '1 tableta', 'Cada 12 horas', '3 días');

INSERT INTO tb_pago (id_cita, monto, metodo_pago) VALUES
(1, 50.00, 'TARJETA'), (2, 60.00, 'YAPE'), (3, 40.00, 'EFECTIVO'),
(4, 80.00, 'TARJETA'), (5, 50.00, 'PLIN'), (13, 70.00, 'YAPE');

INSERT INTO tb_donacion (id_usuario, id_donante, monto, metodo_pago, mensaje) VALUES
(3, 13, 100.00, 'TARJETA', 'De Luis Ramirez: Excelente atención doctor.'),
(4, 14, 50.00,  'YAPE',    'De Elena Vargas: Gracias por todo.');
