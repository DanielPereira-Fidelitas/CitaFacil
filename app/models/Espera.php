<?php
require_once '../app/config/Database.php';

class Espera {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getByUsuario($usuarioId) {
        $stmt = $this->db->prepare("SELECT e.*, s.nombre AS servicio
            FROM lista_espera e JOIN servicios s ON s.id = e.servicio_id
            WHERE e.usuario_id = ? ORDER BY e.fecha DESC, e.id DESC");
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $rows;
    }

    public function getAll() {
        $result = $this->db->query("SELECT e.*, s.nombre AS servicio, u.name AS cliente,
            u.email, u.telefono FROM lista_espera e
            JOIN servicios s ON s.id = e.servicio_id
            JOIN usuarios u ON u.id = e.usuario_id
            ORDER BY (e.estado = 'pendiente') DESC, e.fecha ASC, e.id ASC");
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getById($id) {
        $stmt = $this->db->prepare("SELECT e.*, s.nombre AS servicio
            FROM lista_espera e JOIN servicios s ON s.id = e.servicio_id WHERE e.id = ?");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $row;
    }

    public function create($usuarioId, $servicioId, $fecha) {
        $this->db->begin_transaction();
        try {
            // Serializar solicitudes del mismo cliente para evitar duplicados.
            $stmt = $this->db->prepare('SELECT id FROM usuarios WHERE id = ? FOR UPDATE');
            $stmt->bind_param('i', $usuarioId);
            $stmt->execute();
            $existe = $stmt->get_result()->fetch_assoc();
            $stmt->close();
            if (!$existe) {
                $this->db->rollback();
                return false;
            }
            $stmt = $this->db->prepare("SELECT id FROM lista_espera
                WHERE usuario_id = ? AND servicio_id = ? AND fecha = ? AND estado = 'pendiente'");
            $stmt->bind_param('iis', $usuarioId, $servicioId, $fecha);
            $stmt->execute();
            $duplicada = $stmt->get_result()->fetch_assoc();
            $stmt->close();
            if ($duplicada) {
                $this->db->rollback();
                return false;
            }
            $stmt = $this->db->prepare('INSERT INTO lista_espera (usuario_id, servicio_id, fecha) VALUES (?, ?, ?)');
            $stmt->bind_param('iis', $usuarioId, $servicioId, $fecha);
            $stmt->execute();
            $stmt->close();
            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollback();
            throw $e;
        }
    }

    public function contactar($solicitud) {
        $id = (int)$solicitud['id'];
        $usuarioId = (int)$solicitud['usuario_id'];
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare("UPDATE lista_espera SET estado = 'contactada' WHERE id = ? AND estado = 'pendiente'");
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $actualizada = $stmt->affected_rows === 1;
            $stmt->close();
            if (!$actualizada) {
                $this->db->rollback();
                return false;
            }
            $mensaje = 'Hay disponibilidad para ' . $solicitud['servicio'] . ' el ' . $solicitud['fecha'] . '. Ingresá a Reservar cita para elegir un horario.';
            $stmt = $this->db->prepare("INSERT INTO notificaciones (usuario_id, tipo, mensaje) VALUES (?, 'espera_contactada', ?)");
            $stmt->bind_param('is', $usuarioId, $mensaje);
            $stmt->execute();
            $stmt->close();
            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollback();
            throw $e;
        }
    }
}
