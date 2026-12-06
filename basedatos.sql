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

-- Datos iniciales (los mismos de tu demo)
INSERT INTO servicios (nombre, duracion) VALUES
 ('Corte de cabello',45), ('Corte y peinado',60), ('Tratamiento capilar',90);
 
 -- contraseñas son 1234
 INSERT INTO usuarios (name,email,password,rol) VALUES
 ('Administrador de prueba','admin@example.com','$2a$12$T5BoLh/rYYrJ3M2H7rDaGOBwSa3n0QdCtYAktX2pkTJ/g9quP6MKS','administrador'),
 ('Usuario de prueba','usuario@example.com','$2a$12$9VZkGv3hfUbHJJMxpt3NoO47A8DrqzEdfUhJ90ETiZoAW0VaI5UXW','cliente');
 
 SELECT id, email, rol, LENGTH(password) AS largo FROM usuarios;
 
 ALTER TABLE servicios ADD COLUMN descripcion VARCHAR(200) NOT NULL DEFAULT '';