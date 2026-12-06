<?php require_once '../app/views/layouts/panel_header.php'; ?>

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

            <strong id="adminTotalProximas">0</strong>

            <p>
                Reservaciones futuras del negocio
            </p>

        </article>


        <article class="summary-card">

            <span class="summary-label">
                Citas canceladas
            </span>

            <strong id="adminTotalCanceladas">0</strong>

            <p>
                Reservaciones con estado cancelado
            </p>

        </article>


        <article class="summary-card">

            <span class="summary-label">
                Lista de espera
            </span>

            <strong id="adminTotalEspera">0</strong>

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
                    <!-- Datos desde JavaScript -->
                </tbody>

            </table>

        </div>


    </section>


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
                    <!-- Datos desde JavaScript -->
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

            <article class="quick-access-card">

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
                    Próxima etapa
                </span>

            </article>


            <article class="quick-access-card">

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
                    Próxima etapa
                </span>

            </article>


            <article class="quick-access-card">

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
                    Próxima etapa
                </span>

            </article>

        </div>

    </section>

<?php require_once '../app/views/layouts/panel_footer.php'; ?>
