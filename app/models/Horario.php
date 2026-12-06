<?php
require_once '../app/config/Database.php';

class Horario {

    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getAll() {

        $query = "SELECT * FROM horarios
                  ORDER BY dia_semana ASC";

        $result = $this->db->query($query);

        $horarios = [];

        while ($result && $row = $result->fetch_assoc()) {
            $horarios[] = $row;
        }

        return $horarios;
    }

    public function getByDia($dia) {

        $stmt = $this->db->prepare(
            "SELECT * FROM horarios WHERE dia_semana = ?"
        );

        $stmt->bind_param("i", $dia);
        $stmt->execute();

        return $stmt->get_result()->fetch_assoc();
    }

    public function update($dia, $data) {

        $stmt = $this->db->prepare(
            "UPDATE horarios SET
                hora_apertura = ?,
                hora_cierre = ?,
                descanso_inicio = ?,
                descanso_fin = ?,
                activo = ?
            WHERE dia_semana = ?"
        );

        $stmt->bind_param(
            "ssssii",
            $data['hora_apertura'],
            $data['hora_cierre'],
            $data['descanso_inicio'],
            $data['descanso_fin'],
            $data['activo'],
            $dia
        );

        return $stmt->execute();
    }

    public function guardarHorarios($horarios) {

        $this->db->begin_transaction();

        try {

            foreach ($horarios as $horario) {

                $resultado = $this->update(
                    $horario['dia_semana'],
                    $horario
                );

                if (!$resultado) {
                    throw new Exception(
                        "No se pudo actualizar el horario."
                    );
                }
            }

            $this->db->commit();

            return true;

        } catch (Exception $e) {

            $this->db->rollback();

            return false;
        }
    }
}