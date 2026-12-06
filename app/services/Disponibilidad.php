
<?php
require_once '../app/models/Servicio.php';
require_once '../app/models/Horario.php';
require_once '../app/models/Cita.php';

class Disponibilidad {

    private $servicioModel;
    private $horarioModel;
    private $citaModel;

    public function __construct() {

        $this->servicioModel = new Servicio();

        $this->horarioModel = new Horario();

        $this->citaModel = new Cita();
    }

    

    public function consultar(
        $servicioId,
        $fecha,
        $citaId = 0
    ) {

        date_default_timezone_set('America/Costa_Rica');

      

        $fechaValida = DateTime::createFromFormat(
            '!Y-m-d',
            $fecha
        );

        if (!$fechaValida ||
            $fechaValida->format('Y-m-d') !== $fecha) {

            return [];
        }

        if ($fecha < date('Y-m-d')) {

            return [];
        }

       
        $servicio = $this->servicioModel->getById(
            $servicioId
        );

        if (!$servicio ||
            intval($servicio['activo']) !== 1) {

            return [];
        }


        $duracion = intval($servicio['duracion']);

        

        if ($citaId > 0) {

            $citaOriginal = $this->citaModel->getById(
                $citaId
            );

            if (!$citaOriginal) {

                return [];
            }

            if (intval($citaOriginal['servicio_id']) !==
                intval($servicioId)) {

                return [];
            }

            if (!in_array(
                $citaOriginal['estado'],
                ['pendiente', 'confirmada'],
                true
            )) {

                return [];
            }

            $duracion = intval(
                $citaOriginal['duracion']
            );
        }

        if ($duracion <= 0) {

            return [];
        }

        $diaSemana = intval(
            $fechaValida->format('N')
        );
        $horario = $this->horarioModel->getByDia(
            $diaSemana
        );

        if (!$horario ||
            intval($horario['activo']) !== 1) {

            return [];
        }

        $apertura = $this->horaAMinutos(
            $horario['hora_apertura']
        );

        $cierre = $this->horaAMinutos(
            $horario['hora_cierre']
        );

        $descansoInicio = null;

        $descansoFin = null;

        if ($horario['descanso_inicio'] &&
            $horario['descanso_fin']) {

            $descansoInicio = $this->horaAMinutos(
                $horario['descanso_inicio']
            );

            $descansoFin = $this->horaAMinutos(
                $horario['descanso_fin']
            );
        }

        $citas = $this->citaModel->getCitasPorFecha(
            $fecha
        );

        $disponibles = [];

        for (
            $inicio = $apertura;
            $inicio + $duracion <= $cierre;
            $inicio += 30
        ) {

            $fin = $inicio + $duracion;

            $hora = $this->minutosAHora($inicio);

            // Evitar horarios que ya pasaron

            if (strtotime($fecha . ' ' . $hora) <= time()) {

                continue;
            }

            if ($descansoInicio !== null &&
                $descansoFin !== null) {

                if ($this->hayTraslape(
                    $inicio,
                    $fin,
                    $descansoInicio,
                    $descansoFin
                )) {

                    continue;
                }
            }

            $ocupado = false;

            foreach ($citas as $cita) {


                if (intval($cita['id']) === intval($citaId)) {

                    continue;
                }

                $inicioCita = $this->horaAMinutos(
                    $cita['hora']
                );

                $finCita = $inicioCita +
                    intval($cita['duracion']);

                if ($this->hayTraslape(
                    $inicio,
                    $fin,
                    $inicioCita,
                    $finCita
                )) {

                    $ocupado = true;

                    break;
                }
            }

            if (!$ocupado) {

                $disponibles[] = $hora;
            }
        }

        return $disponibles;
    }

    private function horaAMinutos($hora) {

        $partes = explode(':', $hora);

        return intval($partes[0]) * 60 +
            intval($partes[1]);
    }

    private function minutosAHora($minutos) {

        $hora = intdiv($minutos, 60);

        $minuto = $minutos % 60;

        return sprintf(
            '%02d:%02d',
            $hora,
            $minuto
        );
    }

    private function hayTraslape(
        $inicio1,
        $fin1,
        $inicio2,
        $fin2
    ) {

        return $inicio1 < $fin2 &&
            $fin1 > $inicio2;
    }
}
