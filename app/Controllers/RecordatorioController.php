<?php
require_once '../app/core/Controller.php';

class RecordatorioController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('administrador');
        if (empty($_SESSION['recordatorio_token'])) $_SESSION['recordatorio_token'] = bin2hex(random_bytes(32));
    }
    public function index() {
        $aviso = $_SESSION['recordatorio_aviso'] ?? '';
        unset($_SESSION['recordatorio_aviso']);
        $this->view('recordatorios/index', ['active'=>'recordatorios', 'recordatorios'=>$this->model('Recordatorios')->getAll(), 'token'=>$_SESSION['recordatorio_token'], 'aviso'=>$aviso]);
    }
    private function validarPost() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !is_string($_POST['token'] ?? null) || !hash_equals($_SESSION['recordatorio_token'], $_POST['token'])) $this->redirect('/recordatorio/index');
    }
    public function generar() {
        $this->validarPost();
        try {
            $total = $this->model('Recordatorios')->generar();
            $_SESSION['recordatorio_aviso'] = "Recordatorios nuevos: $total.";
        } catch (Throwable $e) {
            error_log($e->getMessage());
            $_SESSION['recordatorio_aviso'] = 'No fue posible completar la generación.';
        }
        $this->redirect('/recordatorio/index');
    }
    public function enviar() {
        $this->validarPost();
        try {
            $_SESSION['recordatorio_aviso'] = $this->model('Recordatorios')->enviarCorreo((int)($_POST['id'] ?? 0));
        } catch (Throwable $e) {
            error_log($e->getMessage());
            $_SESSION['recordatorio_aviso'] = 'No fue posible completar el envío.';
        }
        $this->redirect('/recordatorio/index');
    }
}
