<?php
require_once '../app/core/Controller.php';

class UserController extends Controller {
    private $userModel;

    public function __construct() {
        session_start();
        $this->requireRole('administrador');
        $this->userModel = $this->model('Usuario');
    }

    public function index() {
        $this->view('usuarios/index', ['active' => 'clientes']);
    }

    public function apiList() {
        header('Content-Type: application/json');
        echo json_encode($this->userModel->getAll());
    }

    public function apiShow($id) {
        header('Content-Type: application/json');
        $user = $this->userModel->getById($id);
        echo json_encode($user
            ? ['success' => true, 'data' => $user]
            : ['success' => false, 'message' => 'Usuario no encontrado']);
    }

    public function apiStore() {
        header('Content-Type: application/json');
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $error = $this->validar($data, true);
        if ($error) {
            echo json_encode(['success' => false, 'message' => $error]);
            return;
        }

        echo json_encode($this->userModel->create($data)
            ? ['success' => true, 'message' => 'Usuario creado correctamente']
            : ['success' => false, 'message' => 'Error al crear el usuario']);
    }

    public function apiUpdate($id) {
        header('Content-Type: application/json');
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $error = $this->validar($data, false, $id);
        if ($error) {
            echo json_encode(['success' => false, 'message' => $error]);
            return;
        }

        echo json_encode($this->userModel->update($id, $data)
            ? ['success' => true, 'message' => 'Usuario actualizado correctamente']
            : ['success' => false, 'message' => 'Error al actualizar el usuario']);
    }

    public function apiDelete($id) {
        header('Content-Type: application/json');

        if ($id == $_SESSION['user_id']) {
            echo json_encode(['success' => false, 'message' => 'No podés eliminar tu propia cuenta']);
            return;
        }

        echo json_encode($this->userModel->delete($id)
            ? ['success' => true, 'message' => 'Usuario eliminado correctamente']
            : ['success' => false, 'message' => 'No se pudo eliminar (puede tener citas asociadas)']);
    }

    // Devuelve un mensaje de error, o null si todo está bien
    private function validar(&$data, $esNuevo, $idActual = null) {
        $data['name'] = trim($data['name'] ?? '');
        $data['email'] = trim($data['email'] ?? '');

        if (strlen($data['name']) < 3 || count(preg_split('/\s+/', $data['name'])) < 2) {
            return 'Ingresá el nombre completo';
        }
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            return 'Ingresá un correo válido';
        }
        if ($esNuevo && empty($data['password'])) {
            return 'La contraseña es requerida';
        }
        if (!empty($data['password']) && strlen($data['password']) < 8) {
            return 'La contraseña debe tener al menos 8 caracteres';
        }

        // Teléfono: vacío o 8 dígitos, se guarda como 0000-0000
        $digitos = preg_replace('/[\s-]/', '', $data['telefono'] ?? '');
        if ($digitos !== '' && !preg_match('/^\d{8}$/', $digitos)) {
            return 'Ingresá un número de ocho dígitos';
        }
        $data['telefono'] = $digitos !== '' ? substr($digitos, 0, 4) . '-' . substr($digitos, 4) : null;

        if (!in_array($data['rol'] ?? '', ['administrador', 'cliente'])) {
            $data['rol'] = 'cliente';
        }

        $existente = $this->userModel->getByEmail($data['email']);
        if ($existente && $existente['id'] != $idActual) {
            return 'Ese correo ya está registrado';
        }
        return null;
    }
}