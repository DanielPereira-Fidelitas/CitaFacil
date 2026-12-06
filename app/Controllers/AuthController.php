<?php
require_once '../app/core/Controller.php';

class AuthController extends Controller {
    public function __construct() {
        session_start();
    }

    public function index() {
        if (isset($_SESSION['user_id'])) {
            $this->redirect($this->homeUrl());
        }

        $data = [];
        if (($_GET['registro'] ?? '') === 'ok') {
            $data['success'] = 'Cuenta creada correctamente. Ya podés iniciar sesión.';
        }
        $this->view('auth/login', $data);
    }

    public function login() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->redirect('/auth/index');
        }

        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        $user = $this->model('Usuario')->getByEmail($email);

        if ($user && password_verify($password, $user['password'])) {
            session_regenerate_id(true);
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_rol'] = $user['rol'];
            $this->redirect($this->homeUrl());
        }

        $this->view('auth/login', [
            'error' => 'Correo o contraseña incorrectos.',
            'old_email' => $email
        ]);
    }

    public function registro() {
        if (isset($_SESSION['user_id'])) {
            $this->redirect($this->homeUrl());
        }

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->view('auth/registro');
            return;
        }

        $nombre = trim($_POST['nombre'] ?? '');
        $correo = strtolower(trim($_POST['correo'] ?? ''));
        $contrasena = $_POST['contrasena'] ?? '';
        $confirmar = $_POST['confirmarContrasena'] ?? '';
        $old = ['nombre' => $nombre, 'correo' => $correo];

        $usuarios = $this->model('Usuario');
        $error = null;

        if ($nombre === '' || $correo === '' || $contrasena === '' || $confirmar === '') {
            $error = 'Completá todos los campos.';
        } elseif (count(preg_split('/\s+/', $nombre)) < 2) {
            $error = 'Ingresá tu nombre y al menos un apellido.';
        } elseif (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            $error = 'Ingresá un correo electrónico válido.';
        } elseif (strlen($contrasena) < 8) {
            $error = 'La contraseña debe tener al menos 8 caracteres.';
        } elseif ($contrasena !== $confirmar) {
            $error = 'Las contraseñas no coinciden.';
        } elseif ($usuarios->getByEmail($correo)) {
            $error = 'Ese correo ya está registrado.';
        }

        if ($error) {
            $this->view('auth/registro', ['error' => $error, 'old' => $old]);
            return;
        }

        // El registro público SIEMPRE crea clientes, nunca administradores
        $usuarios->create([
            'name' => $nombre,
            'email' => $correo,
            'password' => $contrasena,
            'telefono' => null,
            'rol' => 'cliente'
        ]);

        $this->redirect('/auth/index?registro=ok');
    }

    public function logout() {
        session_destroy();
        $this->redirect('/auth/index');
    }
}
