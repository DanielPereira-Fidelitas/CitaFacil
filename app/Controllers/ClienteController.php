<?php
require_once '../app/core/Controller.php';

class ClienteController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('cliente');
        date_default_timezone_set('America/Costa_Rica');
    }

    public function index() {
        $id = (int)$_SESSION['user_id'];
        $citas = $this->model('Cita')->getByUsuario($id);
        $solicitudes = $this->model('Espera')->getByUsuario($id);
        $ahora = date('Y-m-d H:i:s');
        $proximas = array_values(array_filter($citas, function ($cita) use ($ahora) {
            return in_array($cita['estado'], ['pendiente','confirmada'], true)
                && ($cita['fecha'].' '.$cita['hora']) > $ahora;
        }));
        $completadas = array_filter($citas, function ($cita) {
            return $cita['estado'] === 'completada';
        });
        $pendientes = array_filter($solicitudes, function ($fila) {
            return $fila['estado'] === 'pendiente';
        });
        $this->view('Cliente/Index', ['active'=>'dashboard', 'proximas'=>$proximas,
            'totalCompletadas'=>count($completadas), 'totalEspera'=>count($pendientes)]);
    }
}
