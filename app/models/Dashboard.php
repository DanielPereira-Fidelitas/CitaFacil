<?php
require_once '../app/config/Database.php';

class Dashboard {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function administrador() {
        $ahora = date('Y-m-d H:i:s');
        $base = "SELECT c.id, c.fecha, c.hora, c.estado, c.duracion,
                         u.name AS cliente, s.nombre AS servicio
                  FROM citas c JOIN usuarios u ON u.id = c.usuario_id
                  JOIN servicios s ON s.id = c.servicio_id";
        $stmt = $this->db->prepare($base . " WHERE c.estado IN ('pendiente','confirmada')
            AND TIMESTAMP(c.fecha,c.hora) > ? ORDER BY c.fecha,c.hora,c.id");
        $stmt->bind_param('s', $ahora);
        $stmt->execute();
        $proximas = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();

        $stmt = $this->db->prepare($base . " WHERE c.estado IN ('pendiente','confirmada')
            AND DATE_ADD(TIMESTAMP(c.fecha,c.hora), INTERVAL c.duracion MINUTE) <= ?
            ORDER BY c.fecha DESC,c.hora DESC,c.id DESC");
        $stmt->bind_param('s', $ahora);
        $stmt->execute();
        $porCompletar = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        $canceladas = $this->db->query("SELECT COUNT(*) AS total FROM citas WHERE estado='cancelada'")->fetch_assoc();
        return ['proximas' => $proximas, 'porCompletar' => $porCompletar,
                'totalCanceladas' => (int)$canceladas['total']];
    }

    public function completar($id) {
        $ahora = date('Y-m-d H:i:s');
        $stmt = $this->db->prepare("UPDATE citas SET estado='completada'
            WHERE id=? AND estado IN ('pendiente','confirmada')
            AND DATE_ADD(TIMESTAMP(fecha,hora), INTERVAL duracion MINUTE) <= ?");
        $stmt->bind_param('is', $id, $ahora);
        $stmt->execute();
        $ok = $stmt->affected_rows === 1;
        $stmt->close();
        return $ok;
    }
}
