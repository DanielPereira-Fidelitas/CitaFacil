<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <!-- TÍTULO -->
    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                ADMINISTRACIÓN
            </p>

            <h1>Gestión de servicios</h1>

            <p>
                Administrá los servicios que ofrece
                Estudio Nube y configurá su duración.
            </p>
        </div>

    </section>


    <!-- RESUMEN -->
    <section class="dashboard-summary"
             aria-label="Resumen de servicios">

        <article class="summary-card">
            <span class="summary-label">
                Total de servicios
            </span>

            <strong id="totalServicios">0</strong>

            <p>Servicios registrados</p>
        </article>

        <article class="summary-card">
            <span class="summary-label">
                Servicios activos
            </span>

            <strong id="serviciosActivos">0</strong>

            <p>Disponibles para ofrecer</p>
        </article>

        <article class="summary-card">
            <span class="summary-label">
                Servicios inactivos
            </span>

            <strong id="serviciosInactivos">0</strong>

            <p>No disponibles para nuevas reservas</p>
        </article>

    </section>


    <!-- LISTADO Y FORMULARIO -->
    <div class="admin-services-layout">

        <!-- LISTA DE SERVICIOS -->
        <section class="admin-panel"
                 aria-labelledby="listaServiciosTitulo">

            <div class="admin-panel-heading">

                <h2 id="listaServiciosTitulo">
                    Servicios registrados
                </h2>

                <p>
                    Consultá y actualizá los servicios
                    del negocio.
                </p>

            </div>


            <div class="appointments-table-wrapper">

                <table class="appointments-table
                              admin-services-table">

                    <thead>
                        <tr>
                            <th scope="col">Servicio</th>
                            <th scope="col">Duración</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaServicios">

                        <!-- Datos desde JavaScript -->

                    </tbody>

                </table>

            </div>

            <p id="serviciosMessage"
               class="form-message admin-services-message"
               role="status"
               aria-live="polite">
            </p>


        </section>


        <!-- FORMULARIO -->
        <section class="admin-panel"
                 id="panelFormularioServicio"
                 aria-labelledby="tituloFormularioServicio">

            <div class="admin-panel-heading">

                <h2 id="tituloFormularioServicio">
                    Nuevo servicio
                </h2>

                <p id="descripcionFormularioServicio">
                    Completá los datos para agregar
                    un servicio al catálogo.
                </p>

            </div>


            <form id="servicioForm" novalidate>

                <input type="hidden"
                       id="servicioId">

                <!-- NOMBRE -->
                <div class="form-group">

                    <label for="servicioNombre">
                        Nombre del servicio
                    </label>

                    <input type="text"
                           id="servicioNombre"
                           name="nombre"
                           placeholder="Ej. Corte de cabello"
                           maxlength="80"
                           required>

                </div>


                <!-- DESCRIPCIÓN -->
                <div class="form-group">

                    <label for="servicioDescripcion">
                        Descripción
                    </label>

                    <textarea id="servicioDescripcion"
                              name="descripcion"
                              rows="4"
                              maxlength="200"
                              placeholder="Describí brevemente el servicio"
                              required></textarea>

                </div>


                <!-- DURACIÓN -->
                <div class="form-group">

                    <label for="servicioDuracion">
                        Duración en minutos
                    </label>

                    <input type="number"
                           id="servicioDuracion"
                           name="duracion"
                           placeholder="Ej. 45"
                           min="15"
                           max="240"
                           step="5"
                           required>

                    <p class="admin-field-note">
                        Entre 15 y 240 minutos,
                        en intervalos de 5 minutos.
                    </p>

                </div>


                <p id="formServicioMessage"
                   class="form-message"
                   role="status"
                   aria-live="polite">
                </p>


                <div class="admin-form-actions">

                    <button type="button"
                            id="cancelarEdicionServicio"
                            class="booking-back-btn"
                            hidden>
                        Cancelar edición
                    </button>

                    <button type="submit"
                            id="guardarServicio"
                            class="dashboard-primary-btn">
                        Agregar servicio
                    </button>

                </div>

            </form>

        </section>

    </div>

<script src="<?= BASE_URL ?>/js/admin-servicios.js"></script>

<?php require_once '../app/views/layouts/panel_footer.php'; ?>
