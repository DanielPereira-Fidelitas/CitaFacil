<?php
require_once '../app/config/Database.php';

class Recordatorios {
    private $db;
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    // Genera un aviso interno por cita vigente dentro de las próximas 24 horas.
    public function generar($usuarioId = null) {
        $ahora = new DateTimeImmutable('now', new DateTimeZone('America/Costa_Rica'));
        $desde = $ahora->format('Y-m-d H:i:s');
        $hasta = $ahora->modify('+24 hours')->format('Y-m-d H:i:s');
        $sql = "SELECT c.id FROM citas c LEFT JOIN recordatorios r ON r.cita_id = c.id
                WHERE c.estado IN ('pendiente','confirmada') AND r.id IS NULL
                AND TIMESTAMP(c.fecha,c.hora) > ? AND TIMESTAMP(c.fecha,c.hora) <= ?";
        if ($usuarioId !== null) $sql .= ' AND c.usuario_id = ?';
        $stmt = $this->db->prepare($sql);
        if ($usuarioId !== null) $stmt->bind_param('ssi', $desde, $hasta, $usuarioId);
        else $stmt->bind_param('ss', $desde, $hasta);
        $stmt->execute();
        $citas = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        $total = 0;
        foreach ($citas as $fila) {
            $id = (int)$fila['id'];
            $this->db->begin_transaction();
            try {
                $stmt = $this->db->prepare("SELECT c.usuario_id,c.fecha,c.hora,s.nombre AS servicio FROM citas c JOIN servicios s ON s.id=c.servicio_id WHERE c.id=? AND c.estado IN ('pendiente','confirmada') AND TIMESTAMP(c.fecha,c.hora)>? AND TIMESTAMP(c.fecha,c.hora)<=? FOR UPDATE");
                $stmt->bind_param('iss', $id, $desde, $hasta);
                $stmt->execute();
                $cita = $stmt->get_result()->fetch_assoc();
                $stmt->close();
                if (!$cita) { $this->db->rollback(); continue; }
                $stmt = $this->db->prepare('SELECT id FROM recordatorios WHERE cita_id=? FOR UPDATE');
                $stmt->bind_param('i', $id);
                $stmt->execute();
                $existe = $stmt->get_result()->fetch_assoc();
                $stmt->close();
                if ($existe) { $this->db->rollback(); continue; }
                $uid = (int)$cita['usuario_id'];
                $stmt = $this->db->prepare("INSERT INTO recordatorios(cita_id,usuario_id,canal,estado) VALUES (?,?,'sistema','generado')");
                $stmt->bind_param('ii', $id, $uid);
                $stmt->execute();
                $stmt->close();
                $mensaje = $this->mensaje($cita);
                $stmt = $this->db->prepare("INSERT INTO notificaciones(usuario_id,tipo,mensaje,cita_id) VALUES (?,'recordatorio',?,?)");
                $stmt->bind_param('isi', $uid, $mensaje, $id);
                $stmt->execute();
                $stmt->close();
                $this->db->commit();
                $total++;
            } catch (Exception $e) {
                $this->db->rollback();
                throw $e;
            }
        }
        return $total;
    }
    private function mensaje($cita) {
        return 'Te recordamos tu cita de ' . $cita['servicio'] . ' el ' . $cita['fecha'] . ' a las ' . substr($cita['hora'],0,5) . ' en Estudio Nube.';
    }
    public function getAll() {
        return $this->db->query('SELECT r.*, u.name AS cliente, u.email, s.nombre AS servicio, c.fecha, c.hora, c.estado AS estado_cita FROM recordatorios r JOIN citas c ON c.id=r.cita_id JOIN usuarios u ON u.id=r.usuario_id JOIN servicios s ON s.id=c.servicio_id ORDER BY r.id DESC')->fetch_all(MYSQLI_ASSOC);
    }
    // El transporte de correo se configura en el entorno PHP; nunca se simula un envío.
    public function enviarCorreo($id) {
        $from = getenv('CITAFACIL_MAIL_FROM') ?: ini_get('sendmail_from');
        if (!filter_var($from, FILTER_VALIDATE_EMAIL)) return 'Configurá el remitente y transporte de correo de PHP antes de enviar.';
        $ahora = (new DateTimeImmutable('now', new DateTimeZone('America/Costa_Rica')))->format('Y-m-d H:i:s');
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare("SELECT r.id,u.email,s.nombre AS servicio,c.fecha,c.hora FROM recordatorios r JOIN citas c ON c.id=r.cita_id JOIN usuarios u ON u.id=r.usuario_id JOIN servicios s ON s.id=c.servicio_id WHERE r.id=? AND r.estado<>'enviado' AND c.estado IN ('pendiente','confirmada') AND TIMESTAMP(c.fecha,c.hora)>? FOR UPDATE");
            $stmt->bind_param('is', $id, $ahora);
            $stmt->execute();
            $cita = $stmt->get_result()->fetch_assoc();
            $stmt->close();
            if (!$cita || !filter_var($cita['email'], FILTER_VALIDATE_EMAIL)) {
                $this->db->rollback();
                return 'El recordatorio ya fue enviado o la cita o el correo no son válidos.';
            }
            $ok = @mail($cita['email'], 'Recordatorio de cita - CitaFacil', $this->mensaje($cita), "From: $from\r\nContent-Type: text/plain; charset=UTF-8");
            $estado = $ok ? 'enviado' : 'fallido';
            $stmt = $this->db->prepare("UPDATE recordatorios SET canal='correo', estado=? WHERE id=?");
            $stmt->bind_param('si', $estado, $id);
            $stmt->execute();
            $stmt->close();
            $this->db->commit();
            return $ok ? 'Correo aceptado por el servicio de envío.' : 'No se pudo enviar el correo. El aviso interno sigue disponible.';
        } catch (Throwable $e) {
            $this->db->rollback();
            throw $e;
        }
    }
}
