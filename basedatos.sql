DROP DATABASE IF EXISTS citafacil;
CREATE DATABASE citafacil CHARACTER SET utf8mb4;
USE citafacil;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(9) NULL,
  rol ENUM('administrador','cliente') NOT NULL DEFAULT 'cliente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE servicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  duracion INT NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE citas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  servicio_id INT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado ENUM('pendiente','confirmada','cancelada','completada') DEFAULT 'pendiente',
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id)
);

CREATE TABLE lista_espera (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  servicio_id INT NOT NULL,
  fecha DATE NOT NULL,
  estado ENUM('pendiente','contactada') DEFAULT 'pendiente',
  creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id)
);

CREATE TABLE IF NOT EXISTS horarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dia_semana INT NOT NULL UNIQUE,
    hora_apertura TIME NOT NULL,
    hora_cierre TIME NOT NULL,
    activo TINYINT(1) NOT NULL DEFAULT 1
);

-- Datos iniciales (los mismos de tu demo)
INSERT INTO servicios (nombre, duracion) VALUES
 ('Corte de cabello',45), ('Corte y peinado',60), ('Tratamiento capilar',90);
 
 -- contraseñas son 1234
 INSERT INTO usuarios (name,email,password,rol) VALUES
 ('Administrador de prueba','admin@example.com','$2a$12$T5BoLh/rYYrJ3M2H7rDaGOBwSa3n0QdCtYAktX2pkTJ/g9quP6MKS','administrador'),
 ('Usuario de prueba','usuario@example.com','$2a$12$9VZkGv3hfUbHJJMxpt3NoO47A8DrqzEdfUhJ90ETiZoAW0VaI5UXW','cliente');
 
 SELECT id, email, rol, LENGTH(password) AS largo FROM usuarios;
 
 ALTER TABLE servicios ADD COLUMN descripcion VARCHAR(200) NOT NULL DEFAULT '';

 INSERT INTO horarios
(dia_semana, hora_apertura, hora_cierre, activo)
VALUES
(1, '08:00:00', '17:00:00', 1),
(2, '08:00:00', '17:00:00', 1),
(3, '08:00:00', '17:00:00', 1),
(4, '08:00:00', '17:00:00', 1),
(5, '08:00:00', '17:00:00', 1),
(6, '08:00:00', '12:00:00', 1),
(7, '08:00:00', '17:00:00', 0);

ALTER TABLE horarios
ADD COLUMN descanso_inicio TIME NULL,
ADD COLUMN descanso_fin TIME NULL;

UPDATE horarios
SET descanso_inicio = '12:00:00',
    descanso_fin = '13:00:00'
WHERE dia_semana BETWEEN 1 AND 5;

ALTER TABLE citas
ADD COLUMN duracion INT NULL;

SET SQL_SAFE_UPDATES = 0;
UPDATE citas c
INNER JOIN servicios s
    ON c.servicio_id = s.id
SET c.duracion = s.duracion
WHERE c.duracion IS NULL;
SET SQL_SAFE_UPDATES = 1;

ALTER TABLE citas
MODIFY COLUMN duracion INT NOT NULL;

USE citafacil;

-- Notificaciones
CREATE TABLE IF NOT EXISTS notificaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo ENUM(
        'cita_cancelada',
        'espera_disponible',
        'espera_contactada',
        'recordatorio'
    ) NOT NULL,
    mensaje VARCHAR(255) NOT NULL,
    cita_id INT NULL,
    leida TINYINT(1) NOT NULL DEFAULT 0,
    creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE,
    FOREIGN KEY (cita_id) REFERENCES citas(id)
        ON DELETE SET NULL
);

-- Recordatorios
CREATE TABLE IF NOT EXISTS recordatorios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cita_id INT NOT NULL UNIQUE,
    usuario_id INT NOT NULL,
    canal ENUM('sistema','correo')
        NOT NULL DEFAULT 'sistema',
    estado ENUM('generado','enviado','fallido')
        NOT NULL DEFAULT 'generado',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cita_id) REFERENCES citas(id)
        ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE
);

