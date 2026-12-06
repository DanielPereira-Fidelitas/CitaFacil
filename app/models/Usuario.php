<?php
require_once '../app/config/Database.php';

class Usuario {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getAll() {
        $query = "SELECT id, name, email, telefono, rol, created_at FROM usuarios ORDER BY id DESC";
        $result = $this->db->query($query);
        $usuarios = [];
        while ($result && $row = $result->fetch_assoc()) {
            $usuarios[] = $row;
        }
        return $usuarios;
    }

    public function getById($id) {
        $stmt = $this->db->prepare("SELECT id, name, email, telefono, rol FROM usuarios WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc();
    }

    // Este sí trae la contraseña: lo necesita el login
    public function getByEmail($email) {
        $stmt = $this->db->prepare("SELECT * FROM usuarios WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc();
    }

    public function create($data) {
        $stmt = $this->db->prepare(
            "INSERT INTO usuarios (name, email, password, telefono, rol) VALUES (?, ?, ?, ?, ?)"
        );
        $hash = password_hash($data['password'], PASSWORD_DEFAULT);
        $stmt->bind_param("sssss", $data['name'], $data['email'], $hash, $data['telefono'], $data['rol']);
        return $stmt->execute() ? $this->db->insert_id : false;
    }

    public function update($id, $data) {
        if (!empty($data['password'])) {
            $stmt = $this->db->prepare(
                "UPDATE usuarios SET name = ?, email = ?, password = ?, telefono = ?, rol = ? WHERE id = ?"
            );
            $hash = password_hash($data['password'], PASSWORD_DEFAULT);
            $stmt->bind_param("sssssi", $data['name'], $data['email'], $hash, $data['telefono'], $data['rol'], $id);
        } else {
            $stmt = $this->db->prepare(
                "UPDATE usuarios SET name = ?, email = ?, telefono = ?, rol = ? WHERE id = ?"
            );
            $stmt->bind_param("ssssi", $data['name'], $data['email'], $data['telefono'], $data['rol'], $id);
        }
        return $stmt->execute();
    }

    public function delete($id) {
        $stmt = $this->db->prepare("DELETE FROM usuarios WHERE id = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }
}