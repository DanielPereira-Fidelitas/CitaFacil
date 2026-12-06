<?php
require_once '../app/core/Controller.php';

class RecordatorioController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('administrador');
    }

    public function index() {
        $this->view('recordatorios/index', ['active' => 'recordatorios']);
    }
}
