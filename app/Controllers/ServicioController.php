<?php
require_once '../app/core/Controller.php';

class ServicioController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('administrador');
    }

    public function index() {
        $this->view('servicios/index', ['active' => 'servicios']);
    }
}
