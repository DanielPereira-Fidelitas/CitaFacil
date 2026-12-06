<?php
require_once '../app/core/Controller.php';

class ReservaController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('cliente');
    }

    public function index() {
        $this->view('reservas/index', ['active' => 'reservar']);
    }
}
