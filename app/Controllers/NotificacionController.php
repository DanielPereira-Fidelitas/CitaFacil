<?php
require_once '../app/core/Controller.php';

class NotificacionController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('cliente');
        if (empty($_SESSION['notificacion_token'])) $_SESSION['notificacion_token'] = bin2hex(random_bytes(32));
    }
    public function index() {
        $uid = (int)$_SESSION['user_id'];
        $this->model('Recordatorios')->generar($uid);
        $this->view('Notificaciones/index', ['active'=>'notificaciones', 'notificaciones'=>$this->model('Notificacion')->getByUsuario($uid), 'token'=>$_SESSION['notificacion_token']]);
    }
    public function marcarLeidas() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && is_string($_POST['token'] ?? null) && hash_equals($_SESSION['notificacion_token'], $_POST['token'])) {
            $this->model('Notificacion')->marcarLeidas((int)$_SESSION['user_id']);
        }
        $this->redirect('/notificacion/index');
    }
}
