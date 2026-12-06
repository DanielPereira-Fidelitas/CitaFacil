<?php
require_once '../app/core/Controller.php';

class ServicioController extends Controller {

    private $servicioModel;

    public function __construct() {
        session_start();
        $this->requireRole('administrador');
        $this->servicioModel = $this->model('Servicio');
    }

    public function index() {
        $this->view('servicios/index', ['active' => 'servicios']);
    }

    public function listar() {
        $servicios = $this->servicioModel->getAll();

        header('Content-Type: application/json');
        echo json_encode($servicios);
    }

    public function guardar() {
        header('Content-Type: application/json');

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode([
                'success' => false,
                'message' => 'Método no permitido.'
            ]);
            return;
        }

        $id = intval($_POST['id'] ?? 0);
        $nombre = trim($_POST['nombre'] ?? '');
        $descripcion = trim($_POST['descripcion'] ?? '');
        $duracion = filter_var(
            $_POST['duracion'] ?? '',
            FILTER_VALIDATE_INT
        );

        if ($nombre === '' || $descripcion === '') {
            echo json_encode([
                'success' => false,
                'message' => 'Todos los campos son obligatorios.'
            ]);
            return;
        }

        if (strlen($nombre) > 80 || strlen($descripcion) > 200) {
            echo json_encode([
                'success' => false,
                'message' => 'Se superó la longitud permitida.'
            ]);
            return;
        }

        if ($duracion === false || $duracion < 15 ||
            $duracion > 240 || $duracion % 5 !== 0) {

            echo json_encode([
                'success' => false,
                'message' => 'La duración debe estar entre 15 y 240 minutos, en intervalos de 5.'
            ]);
            return;
        }

        $data = [
            'nombre' => $nombre,
            'descripcion' => $descripcion,
            'duracion' => $duracion
        ];

        if ($id > 0) {

            if (!$this->servicioModel->getById($id)) {
                echo json_encode([
                    'success' => false,
                    'message' => 'El servicio no existe.'
                ]);
                return;
            }

            $resultado = $this->servicioModel->update($id, $data);
            $mensaje = 'Servicio actualizado correctamente.';

        } else {

            $resultado = $this->servicioModel->create($data);
            $mensaje = 'Servicio registrado correctamente.';
        }

        echo json_encode([
            'success' => $resultado,
            'message' => $resultado
                ? $mensaje
                : 'No se pudo guardar el servicio.'
        ]);
    }

    public function cambiarEstado() {
        header('Content-Type: application/json');

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode([
                'success' => false,
                'message' => 'Método no permitido.'
            ]);
            return;
        }

        $id = intval($_POST['id'] ?? 0);
        $activo = $_POST['activo'] ?? '';

        if ($id <= 0 || !in_array($activo, ['0', '1'], true)) {
            echo json_encode([
                'success' => false,
                'message' => 'Datos inválidos.'
            ]);
            return;
        }

        if (!$this->servicioModel->getById($id)) {
            echo json_encode([
                'success' => false,
                'message' => 'El servicio no existe.'
            ]);
            return;
        }

        $resultado = $this->servicioModel->cambiarEstado(
            $id,
            intval($activo)
        );

        echo json_encode([
            'success' => $resultado,
            'message' => $resultado
                ? 'Estado actualizado correctamente.'
                : 'No se pudo actualizar el estado.'
        ]);
    }
}