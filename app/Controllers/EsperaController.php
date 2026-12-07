<?php
require_once '../app/core/Controller.php';
require_once '../app/services/Disponibilidad.php';

class EsperaController extends Controller {
    private $espera;
    private $servicio;
    private $horario;

    public function __construct() {
        session_start();
        $this->requireLogin();
        date_default_timezone_set('America/Costa_Rica');
        $this->espera = $this->model('Espera');
        $this->servicio = $this->model('Servicio');
        $this->horario = $this->model('Horario');
        if (empty($_SESSION['espera_token'])) {
            $_SESSION['espera_token'] = bin2hex(random_bytes(32));
        }
    }

    public function index() {
        $data = ['active' => 'espera', 'token' => $_SESSION['espera_token'],
            'aviso' => $_SESSION['espera_aviso'] ?? null];
        unset($_SESSION['espera_aviso']);
        if (($_SESSION['user_rol'] ?? '') === 'administrador') {
            $data['active'] = 'solicitudes';
            $data['solicitudes'] = $this->espera->getAll();
            $disponibilidad = new Disponibilidad();
            foreach ($data['solicitudes'] as &$solicitud) {
                $solicitud['disponible'] = $solicitud['estado'] === 'pendiente'
                    && count($disponibilidad->consultar((int)$solicitud['servicio_id'], $solicitud['fecha'])) > 0;
            }
            unset($solicitud);
            $this->view('espera/admin', $data);
            return;
        }
        $this->requireRole('cliente');
        $data['servicios'] = $this->servicio->getActivos();
        $data['solicitudes'] = $this->espera->getByUsuario((int)$_SESSION['user_id']);
        $this->view('espera/index', $data);
    }

    private function validarPost() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST' ||
            !is_string($_POST['token'] ?? null) ||
            !hash_equals($_SESSION['espera_token'], $_POST['token'])) {
            $this->aviso(false, 'Solicitud no válida. Intentá nuevamente.');
        }
    }

    private function aviso($ok, $mensaje) {
        $_SESSION['espera_aviso'] = ['ok' => $ok, 'mensaje' => $mensaje];
        $this->redirect('/espera/index');
    }

    public function guardar() {
        $this->requireRole('cliente');
        $this->validarPost();
        $servicioId = (int)($_POST['servicio'] ?? 0);
        $fecha = is_string($_POST['fecha'] ?? null) ? $_POST['fecha'] : '';
        $dia = DateTime::createFromFormat('!Y-m-d', $fecha);
        if ($servicioId <= 0 || !$dia || $dia->format('Y-m-d') !== $fecha || $fecha < date('Y-m-d')) {
            $this->aviso(false, 'Seleccioná un servicio y una fecha válida.');
        }
        $servicio = $this->servicio->getById($servicioId);
        $horario = $this->horario->getByDia((int)$dia->format('N'));
        if (!$servicio || (int)$servicio['activo'] !== 1 || !$horario || (int)$horario['activo'] !== 1) {
            $this->aviso(false, 'El servicio o día seleccionado no está disponible.');
        }
        try {
            $ok = $this->espera->create((int)$_SESSION['user_id'], $servicioId, $fecha);
            $this->aviso($ok, $ok ? 'Solicitud registrada correctamente.' : 'Ya tenés una solicitud pendiente para ese servicio y fecha.');
        } catch (Exception $e) {
            error_log($e->getMessage());
            $this->aviso(false, 'No fue posible registrar la solicitud.');
        }
    }

    public function contactar() {
        $this->requireRole('administrador');
        $this->validarPost();
        try {
            $solicitud = $this->espera->getById((int)($_POST['id'] ?? 0));
            $disponibilidad = new Disponibilidad();
            if (!$solicitud || $solicitud['estado'] !== 'pendiente' ||
                count($disponibilidad->consultar((int)$solicitud['servicio_id'], $solicitud['fecha'])) === 0) {
                $this->aviso(false, 'No hay disponibilidad o la solicitud ya fue gestionada.');
            }
            $ok = $this->espera->contactar($solicitud);
            $this->aviso($ok, $ok ? 'Notificación registrada para el cliente.' : 'La solicitud ya fue gestionada.');
        } catch (Exception $e) {
            error_log($e->getMessage());
            $this->aviso(false, 'No fue posible contactar al cliente.');
        }
    }
}
