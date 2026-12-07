<?php require_once '../app/views/layouts/panel_header.php'; ?>
<?php
$primerNombre = explode(' ', trim($_SESSION['user_name']))[0];
$esc = function ($valor) { return htmlspecialchars((string)$valor, ENT_QUOTES, 'UTF-8'); };
$proxima = $data['proximas'][0] ?? null;
$clases = ['pendiente'=>'status-pending','confirmada'=>'status-confirmed'];
$meses = [1=>'ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
?>

    <!-- BIENVENIDA -->
    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                PANEL DEL CLIENTE
            </p>

            <h1>
                Hola,
                <?= htmlspecialchars($primerNombre) ?>
            </h1>

            <p>
                Consultá tus próximas citas y
                administrá tus reservaciones
                desde aquí.
            </p>
        </div>

        <a href="<?= BASE_URL ?>/reserva/index"
           class="dashboard-primary-btn">
            + Nueva reserva
        </a>

    </section>


    <!-- RESUMEN DINÁMICO -->
    <section class="dashboard-summary"
             aria-label="Resumen de citas">

        <article class="summary-card">

            <span class="summary-label">
                Próximas citas
            </span>

            <strong id="totalProximas">
                <?= count($data['proximas']) ?>
            </strong>

            <p>
                Reservaciones programadas
            </p>
        </article>


        <article class="summary-card">

            <span class="summary-label">
                Citas completadas
            </span>

            <strong id="totalCompletadas">
                <?= (int)$data['totalCompletadas'] ?>
            </strong>

            <p>
                Servicios recibidos anteriormente
            </p>
        </article>


        <article class="summary-card">

            <span class="summary-label">
                Lista de espera
            </span>

            <strong id="totalEspera">
                <?= (int)$data['totalEspera'] ?>
            </strong>

            <p>
                Solicitudes pendientes
            </p>
        </article>

    </section>


    <!-- PRÓXIMA CITA -->
    <section class="next-appointment-section">

        <div class="dashboard-section-title">
            <h2>Tu próxima cita</h2>
        </div>

        <?php if ($proxima): $fecha = strtotime($proxima['fecha']); ?>
        <article class="next-appointment-card"
                 id="proximaCitaCard">

            <div class="appointment-date-block">

                <span id="proximaMes"><?= $meses[(int)date('n',$fecha)] ?></span>

                <strong id="proximaDia"><?= date('d',$fecha) ?></strong>

                <span id="proximaAnio"><?= date('Y',$fecha) ?></span>

            </div>


            <div class="next-appointment-info">

                <div class="appointment-title-line">

                    <h3 id="proximaServicio">
                        <?= $esc($proxima['servicio']) ?>
                    </h3>

                    <span id="proximaEstado"
                          class="status <?= $clases[$proxima['estado']] ?>">
                        <?= $esc(ucfirst($proxima['estado'])) ?>
                    </span>

                </div>

                <p id="proximaNegocio">
                    Estudio Nube
                </p>

                <div class="appointment-meta">

                    <span id="proximaFecha">
                        <?= $esc(date('d/m/Y',$fecha)) ?>
                    </span>

                    <span id="proximaHora">
                        <?= $esc(substr($proxima['hora'],0,5)) ?>
                    </span>

                    <span id="proximaDuracion">
                        <?= $esc((int)$proxima['duracion'].' min') ?>
                    </span>

                </div>

            </div>


            <a href="<?= BASE_URL ?>/cita/index"
               class="appointment-detail-link">
                Ver detalle
            </a>

        </article>
        <?php else: ?><p class="demo-data-note">No tenés citas próximas. Podés reservar desde el menú.</p><?php endif; ?>

    </section>


    <!-- TABLA DINÁMICA -->
    <section class="appointments-section">

        <div class="dashboard-section-title">

            <div>
                <h2>Mis próximas citas</h2>

                <p>
                    Reservaciones que tenés
                    programadas.
                </p>
            </div>

            <a href="<?= BASE_URL ?>/cita/index"
               class="section-link">
                Ver todas
            </a>

        </div>


        <div class="appointments-table-wrapper">

            <table class="appointments-table">

                <thead>
                    <tr>
                        <th scope="col">
                            Servicio
                        </th>

                        <th scope="col">
                            Fecha
                        </th>

                        <th scope="col">
                            Hora
                        </th>

                        <th scope="col">
                            Estado
                        </th>
                    </tr>
                </thead>

                <tbody id="citasDashboardBody">

                    <?php foreach ($data['proximas'] as $cita): ?>
                    <tr>
                        <td><?= $esc($cita['servicio']) ?></td>
                        <td><?= $esc(date('d/m/Y', strtotime($cita['fecha']))) ?></td>
                        <td><?= $esc(substr($cita['hora'],0,5)) ?></td>
                        <td><span class="status <?= $clases[$cita['estado']] ?>"><?= $esc(ucfirst($cita['estado'])) ?></span></td>
                    </tr>
                    <?php endforeach; ?>

                </tbody>

            </table>

        </div>


        <p id="sinProximas"
           class="demo-data-note"
           <?= $data['proximas'] ? 'hidden' : '' ?>>
            No tenés citas próximas.
            Podés crear una reservación
            desde el menú.
        </p>


    </section>


    <!-- ACCESOS RÁPIDOS -->
    <section class="quick-access-section">

        <div class="dashboard-section-title">
            <h2>¿Qué necesitás hacer?</h2>
        </div>

        <div class="quick-access-grid">

            <a href="<?= BASE_URL ?>/reserva/index"
               class="quick-access-card">

                <span class="quick-access-number">
                    01
                </span>

                <h3>Reservar una cita</h3>

                <p>
                    Seleccioná un servicio,
                    consultá la disponibilidad
                    y elegí un horario.
                </p>

                <span class="quick-access-action">
                    Reservar
                </span>
            </a>


            <a href="<?= BASE_URL ?>/cita/index"
               class="quick-access-card">

                <span class="quick-access-number">
                    02
                </span>

                <h3>Gestionar mis citas</h3>

                <p>
                    Revisá tus reservaciones,
                    modificá horarios o
                    cancelá una cita.
                </p>

                <span class="quick-access-action">
                    Consultar citas
                </span>
            </a>


            <a href="<?= BASE_URL ?>/espera/index"
               class="quick-access-card">

                <span class="quick-access-number">
                    03
                </span>

                <h3>Lista de espera</h3>

                <p>
                    Solicitá que te contacten
                    cuando se libere un espacio.
                </p>

                <span class="quick-access-action">
                    Ver lista de espera
                </span>
            </a>

        </div>

    </section>

<?php require_once '../app/views/layouts/panel_footer.php'; ?>
