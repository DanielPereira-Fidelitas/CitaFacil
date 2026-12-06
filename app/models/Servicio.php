<?php
require_once '../app/config/Database.php';

class Servicio {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getAll() {
        $query = "SELECT * FROM servicios ORDER BY id DESC";
        $result = $this->db->query($query);

        $servicios = [];

        while ($result && $row = $result->fetch_assoc()) {
            $servicios[] = $row;
        }

        return $servicios;
    }

    public function getById($id) {
        $stmt = $this->db->prepare(
            "SELECT * FROM servicios WHERE id = ?"
        );

        $stmt->bind_param("i", $id);
        $stmt->execute();

        return $stmt->get_result()->fetch_assoc();
    }

    public function create($data) {
        $stmt = $this->db->prepare(
            "INSERT INTO servicios 
            (nombre, descripcion, duracion) 
            VALUES (?, ?, ?)"
        );

        $stmt->bind_param(
            "ssi",
            $data['nombre'],
            $data['descripcion'],
            $data['duracion']
        );

        return $stmt->execute();
    }

    public function update($id, $data) {
        $stmt = $this->db->prepare(
            "UPDATE servicios SET
                nombre = ?,
                descripcion = ?,
                duracion = ?
            WHERE id = ?"
        );

        $stmt->bind_param(
            "ssii",
            $data['nombre'],
            $data['descripcion'],
            $data['duracion'],
            $id
        );

        return $stmt->execute();
    }

    public function cambiarEstado($id, $activo) {
        $stmt = $this->db->prepare(
            "UPDATE servicios SET activo = ? WHERE id = ?"
        );
        $stmt->bind_param("ii", $activo, $id);
        return $stmt->execute();
    }

    public function getActivos() {
        $query = "SELECT * FROM servicios 
                  WHERE activo = 1 ORDER BY nombre";
        $result = $this->db->query($query);
        $servicios = [];
        while ($result && $row = $result->fetch_assoc()) {
            $servicios[] = $row;
        }
        return $servicios;
    }
}