
<?php
require_once '../app/core/Controller.php';
require_once '../app/services/Disponibilidad.php';
require_once '../app/config/Database.php';

class ReservaController extends Controller {

    private $servicioModel;
    private $citaModel;
    private $disponibilidad;
    private $db;

    public function __construct() {

        session_start();

        $this->requireRole('cliente');

        $this->servicioModel = $this->model('Servicio');

        $this->citaModel = $this->model('Cita');

        $this->disponibilidad = new Disponibilidad();

        $this->db = Database::getInstance()->getConnection();
    }

    public function index() {

        $this->view('reservas/index', [
            'active' => 'reservar'
        ]);
    }

    // Consultar servicios activos

    public function servicios() {

        header('Content-Type: application/json');

        $servicios = $this->servicioModel->getActivos();

        echo json_encode($servicios);
    }

    // Consultar horarios disponibles

    public function disponibilidad() {

        header('Content-Type: application/json');

        $servicioId = intval($_GET['servicio_id'] ?? 0);

        $fecha = trim($_GET['fecha'] ?? '');

        if ($servicioId <= 0 || $fecha === '') {

            echo json_encode([
                'success' => false,
                'message' => 'Debe seleccionar un servicio y una fecha.',
                'horarios' => []
            ]);

            return;
        }

        $fechaValida = DateTime::createFromFormat(
            '!Y-m-d',
            $fecha
        );

        if (!$fechaValida ||
            $fechaValida->format('Y-m-d') !== $fecha) {

            echo json_encode([
                'success' => false,
                'message' => 'La fecha seleccionada no es válida.',
                'horarios' => []
            ]);

            return;
        }

        date_default_timezone_set('America/Costa_Rica');

        if ($fecha < date('Y-m-d')) {

            echo json_encode([
                'success' => false,
                'message' => 'No puede seleccionar una fecha anterior a la actual.',
                'horarios' => []
            ]);

            return;
        }

        $servicio = $this->servicioModel->getById(
            $servicioId
        );

        if (!$servicio || intval($servicio['activo']) !== 1) {

            echo json_encode([
                'success' => false,
                'message' => 'El servicio seleccionado no está disponible.',
                'horarios' => []
            ]);

            return;
        }

        $horarios = $this->disponibilidad->consultar(
            $servicioId,
            $fecha
        );

        echo json_encode([
            'success' => true,
            'message' => count($horarios) > 0
                ? 'Horarios disponibles encontrados.'
                : 'No hay horarios disponibles para la fecha seleccionada.',
            'horarios' => $horarios
        ]);
    }

    // Registrar una nueva cita

    public function guardar() {

        header('Content-Type: application/json');

        date_default_timezone_set('America/Costa_Rica');

        // Validar método de solicitud

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

            echo json_encode([
                'success' => false,
                'message' => 'Método de solicitud no permitido.'
            ]);

            return;
        }

        // Obtener los datos de la reserva

        $usuarioId = intval($_SESSION['user_id']);

        $servicioId = intval($_POST['servicio_id'] ?? 0);

        $fecha = trim($_POST['fecha'] ?? '');

        $hora = trim($_POST['hora'] ?? '');

        // Validar campos obligatorios

        if ($servicioId <= 0 || $fecha === '' || $hora === '') {

            echo json_encode([
                'success' => false,
                'message' => 'Todos los campos son obligatorios.'
            ]);

            return;
        }

        // Validar fecha

        $fechaValida = DateTime::createFromFormat(
            '!Y-m-d',
            $fecha
        );

        if (!$fechaValida ||
            $fechaValida->format('Y-m-d') !== $fecha ||
            $fecha < date('Y-m-d')) {

            echo json_encode([
                'success' => false,
                'message' => 'La fecha seleccionada no es válida.'
            ]);

            return;
        }

        // Validar formato de hora

        if (!preg_match('/^([01][0-9]|2[0-3]):[0-5][0-9]$/', $hora)) {

            echo json_encode([
                'success' => false,
                'message' => 'La hora seleccionada no es válida.'
            ]);

            return;
        }

        $transaccionActiva = false;

        try {

            // Iniciar transacción

            $this->db->begin_transaction();

            $transaccionActiva = true;

            // Obtener día de la semana

            $diaSemana = intval($fechaValida->format('N'));

            // Bloquear el horario mientras se registra la cita

            $stmt = $this->db->prepare(
                "SELECT id
                 FROM horarios
                 WHERE dia_semana = ?
                 FOR UPDATE"
            );

            $stmt->bind_param("i", $diaSemana);

            $stmt->execute();

            $horario = $stmt->get_result()->fetch_assoc();

            $stmt->close();

            if (!$horario) {

                throw new Exception(
                    'No existe un horario configurado para ese día.'
                );
            }

            // Consultar y bloquear el servicio seleccionado

            $stmt = $this->db->prepare(
                "SELECT id, duracion, activo
                 FROM servicios
                 WHERE id = ?
                 FOR UPDATE"
            );

            $stmt->bind_param("i", $servicioId);

            $stmt->execute();

            $servicio = $stmt->get_result()->fetch_assoc();

            $stmt->close();

            if (!$servicio || intval($servicio['activo']) !== 1) {

                throw new Exception(
                    'El servicio seleccionado no está disponible.'
                );
            }

            // Consultar nuevamente la disponibilidad

            $horarios = $this->disponibilidad->consultar(
                $servicioId,
                $fecha
            );

            if (!in_array($hora, $horarios, true)) {

                throw new Exception(
                    'El horario seleccionado ya no está disponible. Seleccione otro horario.'
                );
            }

            // Preparar los datos de la cita

            $data = [
                'usuario_id' => $usuarioId,
                'servicio_id' => $servicioId,
                'fecha' => $fecha,
                'hora' => $hora,
                'duracion' => intval($servicio['duracion']),
                'estado' => 'confirmada'
            ];

            // Registrar la cita

            if (!$this->citaModel->create($data)) {

                throw new Exception(
                    'No fue posible registrar la cita.'
                );
            }

            // Confirmar transacción

            $this->db->commit();

            $transaccionActiva = false;

            echo json_encode([
                'success' => true,
                'message' => 'Cita reservada correctamente.'
            ]);

        } catch (Exception $e) {

            if ($transaccionActiva) {

                $this->db->rollback();
            }

            if ($e instanceof mysqli_sql_exception) {

                error_log($e->getMessage());

                $mensaje = 'No fue posible registrar la cita.';

            } else {

                $mensaje = $e->getMessage();
            }

            echo json_encode([
                'success' => false,
                'message' => $mensaje
            ]);
        }
    }
}


