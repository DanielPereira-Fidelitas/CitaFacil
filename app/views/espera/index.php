<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <!-- ENCABEZADO -->
    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                MIS SOLICITUDES
            </p>

            <h1>Lista de espera</h1>

            <p>
                ¿No encontraste disponibilidad?
                Registrá el servicio y el día
                que necesitás.
            </p>
        </div>

        <a href="<?= BASE_URL ?>/reserva/index"
           class="waitlist-text-link">
            Consultar horarios
        </a>

    </section>


    <div class="waitlist-layout">

        <!-- FORMULARIO -->
        <section class="waitlist-card"
                 aria-labelledby="esperaTitulo">

            <div class="waitlist-card-heading">

                <h2 id="esperaTitulo">
                    Solicitar un espacio
                </h2>

                <p>
                    El negocio podrá revisar tu
                    solicitud y contactarte cuando
                    se libere un horario.
                </p>

            </div>


            <form id="esperaForm" method="post" action="<?= BASE_URL ?>/espera/guardar">
                <input type="hidden" name="token" value="<?= htmlspecialchars($data['token']) ?>">

                <!-- SERVICIO -->
                <div class="form-group">

                    <label for="esperaServicio">
                        Servicio
                    </label>

                    <select id="esperaServicio"
                            name="servicio"
                            required>

                        <option value="">
                            Seleccioná un servicio
                        </option>

                        <?php foreach ($data['servicios'] as $servicio): ?>
                            <option value="<?= (int)$servicio['id'] ?>">
                                <?= htmlspecialchars($servicio['nombre']) ?> · <?= (int)$servicio['duracion'] ?> minutos
                            </option>
                        <?php endforeach; ?>

                    </select>

                </div>


                <!-- FECHA -->
                <div class="form-group">

                    <label for="esperaFecha">
                        Fecha deseada
                    </label>

                    <input type="date"
                           id="esperaFecha"
                           name="fecha"
                           min="<?= date('Y-m-d') ?>"
                           required>

                    <p class="waitlist-field-hint">
                        Seleccioná un día de atención del negocio.
                    </p>

                </div>


                <!-- MENSAJES -->
                <p id="esperaMessage"
                   class="form-message <?= !empty($data['aviso']) ? ($data['aviso']['ok'] ? 'success' : 'error') : '' ?>"
                   role="status"
                   aria-live="polite"><?= htmlspecialchars($data['aviso']['mensaje'] ?? '') ?></p>


                <!-- BOTÓN -->
                <button type="submit"
                        class="dashboard-primary-btn waitlist-submit">
                    Registrar solicitud
                </button>

            </form>

        </section>


        <!-- INFORMACIÓN DEL PROCESO -->
        <aside class="waitlist-info"
               aria-labelledby="esperaInfoTitulo">

            <h2 id="esperaInfoTitulo">
                ¿Cómo funciona?
            </h2>

            <ol>
                <li>
                    Buscá primero un horario
                    desde <strong>Reservar cita</strong>.
                </li>

                <li>
                    Si no encontrás disponibilidad,
                    registrá el servicio y la fecha
                    que necesitás.
                </li>

                <li>
                    El administrador revisará la lista
                    y podrá contactarte si se libera
                    un espacio.
                </li>
            </ol>

            <p>
                El ingreso a la lista de espera
                no constituye una cita confirmada.
            </p>

        </aside>

    </div>


    <!-- HISTORIAL DE SOLICITUDES -->
    <section class="waitlist-card waitlist-history"
             aria-labelledby="misSolicitudesTitulo">

        <div class="waitlist-card-heading">

            <h2 id="misSolicitudesTitulo">
                Mis solicitudes
            </h2>

            <p>
                Seguimiento de las fechas
                que solicitaste.
            </p>

        </div>


        <div class="appointments-table-wrapper">

            <table class="appointments-table waitlist-table">

                <thead>
                    <tr>
                        <th scope="col">
                            Servicio
                        </th>

                        <th scope="col">
                            Fecha deseada
                        </th>

                        <th scope="col">
                            Estado
                        </th>
                    </tr>
                </thead>

                <tbody id="esperaTabla">

                    <?php foreach ($data['solicitudes'] as $solicitud): ?>
                        <tr>
                            <td><?= htmlspecialchars($solicitud['servicio']) ?></td>
                            <td><?= htmlspecialchars($solicitud['fecha']) ?></td>
                            <td><span class="status <?= $solicitud['estado'] === 'contactada' ? 'status-confirmed' : 'status-pending' ?>"><?= htmlspecialchars(ucfirst($solicitud['estado'])) ?></span></td>
                        </tr>
                    <?php endforeach; ?>

                </tbody>

            </table>

        </div>


        <p id="esperaVacia"
           class="waitlist-empty"
           <?= empty($data['solicitudes']) ? '' : 'hidden' ?>>
            Todavía no tenés solicitudes
            en lista de espera.
        </p>



    </section>

<?php require_once '../app/views/layouts/panel_footer.php'; ?>
