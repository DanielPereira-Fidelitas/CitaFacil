<?php
require_once '../app/core/Controller.php';

class CitaController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('cliente');
    }

    public function index() {
        $this->view('citas/index', ['active' => 'mis-citas']);
    }
}
