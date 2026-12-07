<?php
require_once '../app/core/Controller.php';

class AdminController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('administrador');
        date_default_timezone_set('America/Costa_Rica');
        if (empty($_SESSION['agenda_token'])) {
            $_SESSION['agenda_token'] = bin2hex(random_bytes(32));
        }
    }

    public function index() {
        $data = $this->model('Dashboard')->administrador();
        $data['active'] = 'dashboard';
        $data['solicitudes'] = array_values(array_filter($this->model('Espera')->getAll(), function ($fila) {
            return $fila['estado'] === 'pendiente';
        }));
        $data['token'] = $_SESSION['agenda_token'];
        $data['aviso'] = $_SESSION['agenda_aviso'] ?? '';
        unset($_SESSION['agenda_aviso']);
        $this->view('Admin/Index', $data);
    }

    public function completar() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !is_string($_POST['token'] ?? null)
            || !hash_equals($_SESSION['agenda_token'], $_POST['token'])) {
            $this->redirect('/admin/index#agenda');
        }
        $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT, ['options'=>['min_range'=>1]]);
        try {
            $ok = $id && $this->model('Dashboard')->completar($id);
            $_SESSION['agenda_aviso'] = $ok ? 'Cita marcada como completada.' : 'La cita no se puede completar todavía.';
        } catch (Throwable $e) {
            error_log($e->getMessage());
            $_SESSION['agenda_aviso'] = 'No fue posible actualizar la cita.';
        }
        $this->redirect('/admin/index#agenda');
    }
}
