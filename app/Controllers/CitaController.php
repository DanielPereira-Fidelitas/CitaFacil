
<?php
require_once '../app/core/Controller.php';
require_once '../app/services/Disponibilidad.php';
require_once '../app/config/Database.php';

class CitaController extends Controller {

    private $citaModel;
    private $disponibilidad;
    private $db;

    public function __construct() {

        session_start();

        $this->requireRole('cliente');

        $this->citaModel = $this->model('Cita');

        $this->disponibilidad = new Disponibilidad();

        $this->db = Database::getInstance()->getConnection();

        date_default_timezone_set('America/Costa_Rica');
    }

    public function index() {

        $this->view('citas/index', [
            'active' => 'mis-citas'
        ]);
    }

    // Consultar citas del cliente

    public function listar() {

        header('Content-Type: application/json');

        $usuarioId = intval($_SESSION['user_id']);

        $citas = $this->citaModel->getByUsuario(
            $usuarioId
        );

        echo json_encode($citas);
    }

    // Validar si una cita puede modificarse

    private function puedeModificar($cita) {

        if (!$cita) {

            return false;
        }

        if (intval($cita['usuario_id']) !==
            intval($_SESSION['user_id'])) {

            return false;
        }

        if (!in_array(
            $cita['estado'],
            ['pendiente', 'confirmada'],
            true
        )) {

            return false;
        }

        $fechaHora = strtotime(
            $cita['fecha'] . ' ' . $cita['hora']
        );

        if ($fechaHora <= time()) {

            return false;
        }

        return true;
    }

    // Validar fecha seleccionada

    private function validarFecha($fecha) {

        $fechaValida = DateTime::createFromFormat(
            '!Y-m-d',
            $fecha
        );

        return $fechaValida &&
            $fechaValida->format('Y-m-d') === $fecha &&
            $fecha >= date('Y-m-d');
    }

    // Consultar disponibilidad para modificar una cita

    public function disponibilidad() {

        header('Content-Type: application/json');

        $citaId = intval($_GET['cita_id'] ?? 0);

        $fecha = trim($_GET['fecha'] ?? '');

        if ($citaId <= 0 || !$this->validarFecha($fecha)) {

            echo json_encode([
                'success' => false,
                'message' => 'Los datos seleccionados no son válidos.',
                'horarios' => []
            ]);

            return;
        }

        $cita = $this->citaModel->getById($citaId);

        if (!$this->puedeModificar($cita)) {

            echo json_encode([
                'success' => false,
                'message' => 'No es posible modificar esta cita.',
                'horarios' => []
            ]);

            return;
        }

        $horarios = $this->disponibilidad->consultar(
            intval($cita['servicio_id']),
            $fecha,
            $citaId
        );

        echo json_encode([
            'success' => true,
            'message' => count($horarios) > 0
                ? 'Horarios disponibles encontrados.'
                : 'No hay horarios disponibles para la fecha seleccionada.',
            'horarios' => $horarios
        ]);
    }

    // Modificar una cita existente

    public function modificar() {

        header('Content-Type: application/json');

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

            echo json_encode([
                'success' => false,
                'message' => 'Método de solicitud no permitido.'
            ]);

            return;
        }

        $usuarioId = intval($_SESSION['user_id']);

        $citaId = intval($_POST['cita_id'] ?? 0);

        $fecha = trim($_POST['fecha'] ?? '');

        $hora = trim($_POST['hora'] ?? '');

        // Validar campos obligatorios

        if ($citaId <= 0 || $fecha === '' || $hora === '') {

            echo json_encode([
                'success' => false,
                'message' => 'Todos los campos son obligatorios.'
            ]);

            return;
        }

        // Validar fecha

        if (!$this->validarFecha($fecha)) {

            echo json_encode([
                'success' => false,
                'message' => 'La fecha seleccionada no es válida.'
            ]);

            return;
        }

        // Validar hora

        if (!preg_match(
            '/^([01][0-9]|2[0-3]):[0-5][0-9]$/',
            $hora
        )) {

            echo json_encode([
                'success' => false,
                'message' => 'La hora seleccionada no es válida.'
            ]);

            return;
        }

        // Consultar cita original

        $citaOriginal = $this->citaModel->getById(
            $citaId
        );

        if (!$this->puedeModificar($citaOriginal)) {

            echo json_encode([
                'success' => false,
                'message' => 'No es posible modificar esta cita.'
            ]);

            return;
        }

        $transaccionActiva = false;

        try {

            // Iniciar transacción

            $this->db->begin_transaction();

            $transaccionActiva = true;

            // Obtener día original y nuevo día

            $diaOriginal = intval(
                date('N', strtotime($citaOriginal['fecha']))
            );

            $diaNuevo = intval(
                date('N', strtotime($fecha))
            );

            // Bloquear ambos días en el mismo orden

            $dias = array_unique([
                $diaOriginal,
                $diaNuevo
            ]);

            sort($dias);

            foreach ($dias as $dia) {

                $stmt = $this->db->prepare(
                    "SELECT id
                     FROM horarios
                     WHERE dia_semana = ?
                     FOR UPDATE"
                );

                $stmt->bind_param("i", $dia);

                $stmt->execute();

                $horario = $stmt->get_result()->fetch_assoc();

                $stmt->close();

                if (!$horario) {

                    throw new Exception(
                        'No existe un horario configurado para ese día.'
                    );
                }
            }

            // Bloquear el servicio

            $servicioId = intval(
                $citaOriginal['servicio_id']
            );

            $stmt = $this->db->prepare(
                "SELECT id, activo
                 FROM servicios
                 WHERE id = ?
                 FOR UPDATE"
            );

            $stmt->bind_param("i", $servicioId);

            $stmt->execute();

            $servicio = $stmt->get_result()->fetch_assoc();

            $stmt->close();

            if (!$servicio ||
                intval($servicio['activo']) !== 1) {

                throw new Exception(
                    'El servicio ya no está disponible.'
                );
            }

            // Bloquear la cita que se desea modificar

            $stmt = $this->db->prepare(
                "SELECT *
                 FROM citas
                 WHERE id = ?
                 FOR UPDATE"
            );

            $stmt->bind_param("i", $citaId);

            $stmt->execute();

            $cita = $stmt->get_result()->fetch_assoc();

            $stmt->close();

            // Validar nuevamente la cita

            if (!$this->puedeModificar($cita)) {

                throw new Exception(
                    'No es posible modificar esta cita.'
                );
            }

            // Verificar que la cita no haya cambiado

            if ($cita['fecha'] !== $citaOriginal['fecha'] ||
                $cita['hora'] !== $citaOriginal['hora'] ||
                intval($cita['servicio_id']) !== $servicioId) {

                throw new Exception(
                    'La cita fue modificada anteriormente. Actualice la información.'
                );
            }

            // Consultar nuevamente la disponibilidad

            $horarios = $this->disponibilidad->consultar(
                $servicioId,
                $fecha,
                $citaId
            );

            if (!in_array($hora, $horarios, true)) {

                throw new Exception(
                    'El horario seleccionado ya no está disponible.'
                );
            }

            // Preparar nuevos datos

            $data = [
                'fecha' => $fecha,
                'hora' => $hora
            ];

            // Actualizar cita

            if (!$this->citaModel->update(
                $citaId,
                $usuarioId,
                $data
            )) {

                throw new Exception(
                    'No fue posible modificar la cita.'
                );
            }

            // Si cambia el horario, retirar el recordatorio anterior.
            // Así se podrá generar uno para la nueva fecha y hora.
            if ($cita['fecha'] !== $fecha || substr($cita['hora'], 0, 5) !== $hora) {
                $stmt = $this->db->prepare("DELETE FROM notificaciones WHERE cita_id = ? AND tipo = 'recordatorio'");
                $stmt->bind_param('i', $citaId);
                $stmt->execute();
                $stmt->close();
                $stmt = $this->db->prepare('DELETE FROM recordatorios WHERE cita_id = ?');
                $stmt->bind_param('i', $citaId);
                $stmt->execute();
                $stmt->close();
            }

            // Confirmar transacción

            $this->db->commit();

            $transaccionActiva = false;

            echo json_encode([
                'success' => true,
                'message' => 'Cita modificada correctamente.'
            ]);

        } catch (Exception $e) {

            if ($transaccionActiva) {

                $this->db->rollback();
            }

            if ($e instanceof mysqli_sql_exception) {

                error_log($e->getMessage());

                $mensaje = 'No fue posible modificar la cita.';

            } else {

                $mensaje = $e->getMessage();
            }

            echo json_encode([
                'success' => false,
                'message' => $mensaje
            ]);
        }
    }
    // Cancelar una cita y registrar el aviso dentro del sistema.
    public function cancelar() {
        header('Content-Type: application/json');

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Método no permitido.']);
            return;
        }

        $citaId = intval($_POST['cita_id'] ?? 0);
        $usuarioId = intval($_SESSION['user_id']);
        if ($citaId <= 0) {
            echo json_encode(['success' => false, 'message' => 'Cita no válida.']);
            return;
        }

        $transaccionActiva = false;
        try {
            $this->db->begin_transaction();
            $transaccionActiva = true;

            if (!$this->citaModel->cancelar($citaId, $usuarioId)) {
                $this->db->rollback();
                echo json_encode(['success' => false, 'message' => 'No es posible cancelar esta cita.']);
                return;
            }

            $mensaje = 'Tu cita fue cancelada correctamente.';
            $stmt = $this->db->prepare(
                "INSERT INTO notificaciones (usuario_id, tipo, mensaje, cita_id)
                 VALUES (?, 'cita_cancelada', ?, ?)"
            );
            $stmt->bind_param('isi', $usuarioId, $mensaje, $citaId);
            $stmt->execute();
            $stmt->close();

            $this->db->commit();
            echo json_encode(['success' => true, 'message' => 'Cita cancelada correctamente.']);
        } catch (Exception $e) {
            if ($transaccionActiva) {
                $this->db->rollback();
            }
            error_log($e->getMessage());
            echo json_encode(['success' => false, 'message' => 'No fue posible cancelar la cita.']);
        }
    }
}


