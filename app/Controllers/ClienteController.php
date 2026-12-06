<?php 
require_once '../app/core/Controller.php';

class ClienteController extends Controller {
    public function __construct() {
        session_start();
        $this->requireRole('cliente');
    }

    public function index() {
        $this->view('cliente/index', ['active' => 'dashboard']);
    }
}