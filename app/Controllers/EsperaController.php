<?php
require_once '../app/core/Controller.php';

class EsperaController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('cliente');
    }

    public function index() {
        $this->view('espera/index', ['active' => 'espera']);
    }
}
