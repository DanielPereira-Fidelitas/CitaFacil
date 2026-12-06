<?php
require_once '../app/core/Controller.php';

class HorarioController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('administrador');
    }

    public function index() {
        $this->view('horarios/index', ['active' => 'horarios']);
    }
}
