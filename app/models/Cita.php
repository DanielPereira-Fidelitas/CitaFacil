
<?php
require_once '../app/config/Database.php';

class Cita {

    private $db;

    public function __construct() {

        $this->db = Database::getInstance()->getConnection();
    }

    public function getCitasPorFecha($fecha) {

        $stmt = $this->db->prepare(
            "SELECT
                id,
                hora,
                estado,
                duracion
            FROM citas
            WHERE fecha = ?
                AND estado != 'cancelada'
            ORDER BY hora ASC"
        );

        $stmt->bind_param("s", $fecha);
        $stmt->execute();

        $result = $stmt->get_result();

        $citas = [];

        while ($row = $result->fetch_assoc()) {

            $citas[] = $row;
        }

        return $citas;
    }

    public function getByUsuario($usuarioId) {

        $stmt = $this->db->prepare(
            "SELECT
                c.id,
                c.usuario_id,
                c.servicio_id,
                c.fecha,
                c.hora,
                c.estado,
                s.nombre AS servicio,
                c.duracion
            FROM citas c
            INNER JOIN servicios s
                ON c.servicio_id = s.id
            WHERE c.usuario_id = ?
            ORDER BY c.fecha ASC, c.hora ASC"
        );

        $stmt->bind_param("i", $usuarioId);
        $stmt->execute();

        $result = $stmt->get_result();

        $citas = [];

        while ($row = $result->fetch_assoc()) {

            $citas[] = $row;
        }

        return $citas;
    }

    public function getById($id) {

        $stmt = $this->db->prepare(
            "SELECT * FROM citas WHERE id = ?"
        );

        $stmt->bind_param("i", $id);
        $stmt->execute();

        return $stmt->get_result()->fetch_assoc();
    }

    public function create($data) {

        $stmt = $this->db->prepare(
            "INSERT INTO citas (
                usuario_id,
                servicio_id,
                fecha,
                hora,
                duracion,
                estado
            ) VALUES (?, ?, ?, ?, ?, ?)"
        );

        $stmt->bind_param(
            "iissis",
            $data['usuario_id'],
            $data['servicio_id'],
            $data['fecha'],
            $data['hora'],
            $data['duracion'],
            $data['estado']
        );

        return $stmt->execute();
    }

    public function update($id, $usuarioId, $data) {

        $stmt = $this->db->prepare(
            "UPDATE citas
            SET
                fecha = ?,
                hora = ?
            WHERE id = ?
                AND usuario_id = ?
                AND estado IN ('pendiente', 'confirmada')"
        );

        $stmt->bind_param(
            "ssii",
            $data['fecha'],
            $data['hora'],
            $id,
            $usuarioId
        );

        return $stmt->execute();
    }
    // Cancelar únicamente una cita propia, activa y futura.
    public function cancelar($id, $usuarioId) {
        $ahora = date('Y-m-d H:i:s');
        $stmt = $this->db->prepare(
            "UPDATE citas SET estado = 'cancelada'
             WHERE id = ? AND usuario_id = ?
               AND estado IN ('pendiente', 'confirmada')
               AND TIMESTAMP(fecha, hora) > ?"
        );
        $stmt->bind_param("iis", $id, $usuarioId, $ahora);
        $stmt->execute();
        $actualizada = $stmt->affected_rows === 1;
        $stmt->close();
        return $actualizada;
    }
}
