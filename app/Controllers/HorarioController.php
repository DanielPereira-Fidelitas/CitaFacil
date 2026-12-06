<?php
require_once '../app/core/Controller.php';

class HorarioController extends Controller {

    private $horarioModel;

    public function __construct() {
        session_start();
        $this->requireRole('administrador');
        $this->horarioModel = $this->model('Horario');
    }

    public function index() {
        $this->view('horarios/index', ['active' => 'horarios']);
    }

    public function listar() {

        header('Content-Type: application/json');

        $horarios = $this->horarioModel->getAll();

        echo json_encode($horarios);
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

        $horarios = json_decode(
            file_get_contents('php://input'),
            true
        );

        if (!is_array($horarios) || count($horarios) !== 7) {

            echo json_encode([
                'success' => false,
                'message' => 'Debe configurar los siete días de la semana.'
            ]);

            return;
        }

        $horariosValidados = [];
        $diasRegistrados = [];

        foreach ($horarios as $horario) {

            $dia = intval($horario['dia_semana'] ?? 0);
            $activo = $horario['activo'] ?? null;

            $apertura = $horario['hora_apertura'] ?? '';
            $cierre = $horario['hora_cierre'] ?? '';

            $descansoInicio = $horario['descanso_inicio'] ?? '';
            $descansoFin = $horario['descanso_fin'] ?? '';

            if ($dia < 1 || $dia > 7 ||
                in_array($dia, $diasRegistrados)) {

                echo json_encode([
                    'success' => false,
                    'message' => 'Día de la semana inválido o repetido.'
                ]);

                return;
            }

            if (!in_array($activo, [0, 1], true)) {

                echo json_encode([
                    'success' => false,
                    'message' => 'Estado del horario inválido.'
                ]);

                return;
            }

            $diasRegistrados[] = $dia;

            if ($activo === 1) {

                if (!$this->horaValida($apertura) ||
                    !$this->horaValida($cierre)) {

                    echo json_encode([
                        'success' => false,
                        'message' => 'Las horas de apertura y cierre son inválidas.'
                    ]);

                    return;
                }

                if ($apertura >= $cierre) {

                    echo json_encode([
                        'success' => false,
                        'message' => 'La hora de cierre debe ser posterior a la apertura.'
                    ]);

                    return;
                }

                if ($descansoInicio !== '' || $descansoFin !== '') {

                    if (!$this->horaValida($descansoInicio) ||
                        !$this->horaValida($descansoFin)) {

                        echo json_encode([
                            'success' => false,
                            'message' => 'Debe completar ambas horas de descanso.'
                        ]);

                        return;
                    }

                    if ($descansoInicio < $apertura ||
                        $descansoFin > $cierre ||
                        $descansoInicio >= $descansoFin ||
                        ($descansoInicio === $apertura &&
                         $descansoFin === $cierre)) {

                        echo json_encode([
                            'success' => false,
                            'message' => 'El descanso debe estar dentro del horario de atención y permitir tiempo de atención.'
                        ]);

                        return;
                    }
                }

            } else {

                // Conservar las horas anteriores
                // cuando el día está desactivado.

                $horarioAnterior = $this->horarioModel->getByDia($dia);

                if (!$horarioAnterior) {

                    echo json_encode([
                        'success' => false,
                        'message' => 'No se encontró el horario del día.'
                    ]);

                    return;
                }

                $apertura = $horarioAnterior['hora_apertura'];
                $cierre = $horarioAnterior['hora_cierre'];
                $descansoInicio = $horarioAnterior['descanso_inicio'];
                $descansoFin = $horarioAnterior['descanso_fin'];
            }

            $horariosValidados[] = [
                'dia_semana' => $dia,
                'hora_apertura' => $apertura,
                'hora_cierre' => $cierre,
                'descanso_inicio' => $descansoInicio ?: null,
                'descanso_fin' => $descansoFin ?: null,
                'activo' => $activo
            ];
        }

        $diasActivos = 0;
        foreach ($horariosValidados as $horario) {
            if ($horario['activo'] === 1) {
                $diasActivos++;
            }
        }
        if ($diasActivos === 0) {

            echo json_encode([
                'success' => false,
                'message' => 'Debe habilitar al menos un día de atención.'
            ]);

            return;
        }

        $resultado = $this->horarioModel->guardarHorarios(
            $horariosValidados
        );

        echo json_encode([
            'success' => $resultado,
            'message' => $resultado
                ? 'Horarios actualizados correctamente.'
                : 'No fue posible guardar los horarios.'
        ]);
    }

    private function horaValida($hora) {

        if (!is_string($hora)) {
            return false;
        }

        return preg_match(
            '/^([01][0-9]|2[0-3]):(00|30)$/',
            $hora
        ) === 1;
    }
}
