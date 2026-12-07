<?php
require_once '../app/config/Database.php';

class Notificacion {
    private $db;
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    public function getByUsuario($usuarioId) {
        $stmt = $this->db->prepare('SELECT id, tipo, mensaje, leida, creada_en FROM notificaciones WHERE usuario_id = ? ORDER BY creada_en DESC, id DESC');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $rows;
    }
    public function marcarLeidas($usuarioId) {
        $stmt = $this->db->prepare('UPDATE notificaciones SET leida = 1 WHERE usuario_id = ? AND leida = 0');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        $stmt->close();
    }
}
