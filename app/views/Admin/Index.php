<?php require_once '../app/views/layouts/panel_header.php'; ?>
<?php
$esc = function ($valor) { return htmlspecialchars((string)$valor, ENT_QUOTES, 'UTF-8'); };
$clases = ['pendiente'=>'status-pending','confirmada'=>'status-confirmed'];
?>

    <!-- BIENVENIDA -->
    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                PANEL ADMINISTRATIVO
            </p>

            <h1>Administración del negocio</h1>

            <p>
                Consultá las reservaciones
                y las solicitudes de los clientes
                desde un solo lugar.
            </p>
        </div>

    </section>


    <!-- INDICADORES -->
    <section class="dashboard-summary"
             aria-label="Resumen administrativo">

        <article class="summary-card">

            <span class="summary-label">
                Próximas citas
            </span>

            <strong id="adminTotalProximas"><?= count($data['proximas']) ?></strong>

            <p>
                Reservaciones futuras del negocio
            </p>

        </article>


        <article class="summary-card">

            <span class="summary-label">
                Citas canceladas
            </span>

            <strong id="adminTotalCanceladas"><?= (int)$data['totalCanceladas'] ?></strong>

            <p>
                Reservaciones con estado cancelado
            </p>

        </article>


        <article class="summary-card">

            <span class="summary-label">
                Lista de espera
            </span>

            <strong id="adminTotalEspera"><?= count($data['solicitudes']) ?></strong>

            <p>
                Solicitudes pendientes de revisión
            </p>

        </article>

    </section>


    <!-- AGENDA GENERAL -->
    <section class="appointments-section"
             id="agenda">

        <div class="dashboard-section-title">

            <div>
                <h2>Próximas citas del negocio</h2>
                <?php if ($data['aviso'] !== ''): ?><p role="status"><?= $esc($data['aviso']) ?></p><?php endif; ?>

                <p>
                    Reservaciones programadas
                    en Estudio Nube.
                </p>
            </div>

        </div>


        <div class="appointments-table-wrapper">

            <table class="appointments-table">

                <thead>
                    <tr>
                        <th scope="col">
                            Cliente
                        </th>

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

                <tbody id="adminTablaCitas">
                    <?php foreach ($data['proximas'] as $cita): ?>
                    <tr>
                        <td><?= $esc($cita['cliente']) ?></td>
                        <td><?= $esc($cita['servicio']) ?></td>
                        <td><?= $esc(date('d/m/Y', strtotime($cita['fecha']))) ?></td>
                        <td><?= $esc(substr($cita['hora'],0,5)) ?></td>
                        <td><span class="status <?= $clases[$cita['estado']] ?>"><?= $esc(ucfirst($cita['estado'])) ?></span></td>
                    </tr>
                    <?php endforeach; ?>
                    <?php if (!$data['proximas']): ?><tr><td colspan="5">No hay citas próximas.</td></tr><?php endif; ?>
                </tbody>

            </table>

        </div>


    </section>


    <?php if ($data['porCompletar']): ?>
    <section class="appointments-section">
        <div class="dashboard-section-title"><div><h2>Citas por completar</h2>
        <p>Marcá como completadas las citas atendidas cuyo horario ya terminó.</p></div></div>
        <div class="appointments-table-wrapper">
        <table class="appointments-table">
            <thead><tr><th>Cliente</th><th>Servicio</th><th>Fecha</th><th>Hora</th><th>Acción</th></tr></thead>
            <tbody>
            <?php foreach ($data['porCompletar'] as $cita): ?>
            <tr>
                <td><?= $esc($cita['cliente']) ?></td><td><?= $esc($cita['servicio']) ?></td>
                <td><?= $esc(date('d/m/Y',strtotime($cita['fecha']))) ?></td><td><?= $esc(substr($cita['hora'],0,5)) ?></td>
                <td><form method="post" action="<?= BASE_URL ?>/admin/completar">
                    <input type="hidden" name="token" value="<?= $esc($data['token']) ?>">
                    <input type="hidden" name="id" value="<?= (int)$cita['id'] ?>">
                    <button type="submit" class="dashboard-primary-btn">Completar</button>
                </form></td>
            </tr>
            <?php endforeach; ?>
            </tbody>
        </table></div>
    </section>
    <?php endif; ?>

    <!-- SOLICITUDES EN ESPERA -->
    <section class="appointments-section"
             id="solicitudes">

        <div class="dashboard-section-title">

            <div>
                <h2>Solicitudes de lista de espera</h2>

                <p>
                    Clientes que esperan
                    disponibilidad para una fecha.
                </p>
            </div>

        </div>


        <div class="appointments-table-wrapper">

            <table class="appointments-table">

                <thead>
                    <tr>
                        <th scope="col">
                            Cliente
                        </th>

                        <th scope="col">
                            Servicio
                        </th>

                        <th scope="col">
                            Fecha solicitada
                        </th>

                        <th scope="col">
                            Estado
                        </th>
                    </tr>
                </thead>

                <tbody id="adminTablaEspera">
                    <?php foreach ($data['solicitudes'] as $solicitud): ?>
                    <tr>
                        <td><?= $esc($solicitud['cliente']) ?></td>
                        <td><?= $esc($solicitud['servicio']) ?></td>
                        <td><?= $esc(date('d/m/Y', strtotime($solicitud['fecha']))) ?></td>
                        <td><span class="status status-pending">Pendiente</span></td>
                    </tr>
                    <?php endforeach; ?>
                    <?php if (!$data['solicitudes']): ?><tr><td colspan="4">No hay solicitudes pendientes.</td></tr><?php endif; ?>
                </tbody>

            </table>

        </div>


    </section>


    <!-- INFORMACIÓN -->
    <section class="quick-access-section">

        <div class="dashboard-section-title">
            <h2>Módulos administrativos</h2>
        </div>

        <div class="quick-access-grid">

            <a href="<?= BASE_URL ?>/servicio/index" class="quick-access-card">

                <span class="quick-access-number">
                    01
                </span>

                <h3>Servicios</h3>

                <p>
                    Registrar, consultar y actualizar
                    los servicios del negocio,
                    incluyendo su duración.
                </p>

                <span class="quick-access-action">
                    Gestionar servicios
                </span>

            </a>


            <a href="<?= BASE_URL ?>/user/index" class="quick-access-card">

                <span class="quick-access-number">
                    02
                </span>

                <h3>Clientes</h3>

                <p>
                    Consultar y actualizar
                    la información de contacto
                    de los clientes.
                </p>

                <span class="quick-access-action">
                    Gestionar clientes
                </span>

            </a>


            <a href="<?= BASE_URL ?>/horario/index" class="quick-access-card">

                <span class="quick-access-number">
                    03
                </span>

                <h3>Horarios</h3>

                <p>
                    Configurar los días y
                    horarios de atención
                    del negocio.
                </p>

                <span class="quick-access-action">
                    Gestionar horarios
                </span>

            </a>

        </div>

    </section>

<?php require_once '../app/views/layouts/panel_footer.php'; ?>
