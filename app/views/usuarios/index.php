<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <!-- TÍTULO -->
    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                ADMINISTRACIÓN
            </p>

            <h1>Gestión de clientes</h1>

            <p>
                Consultá los clientes registrados
                y mantené actualizada su información
                de contacto.
            </p>
        </div>

    </section>


    <!-- RESUMEN -->
    <section class="admin-clientes-summary">

        <article class="summary-card">
            <span class="summary-label">
                Clientes registrados
            </span>

            <strong id="totalClientes">0</strong>

            <p>Perfiles registrados</p>
        </article>

        <article class="summary-card">
            <span class="summary-label">
                Contactos con teléfono
            </span>

            <strong id="clientesConTelefono">0</strong>

            <p>Clientes con número registrado</p>
        </article>

    </section>


    <div class="admin-clientes-layout">

        <!-- LISTADO -->
        <section class="admin-panel"
                 aria-labelledby="listadoClientesTitulo">

            <div class="admin-panel-heading">

                <h2 id="listadoClientesTitulo">
                    Clientes registrados
                </h2>

                <p>
                    Buscá un cliente por nombre
                    o correo electrónico.
                </p>
            </div>

            <div class="admin-clientes-toolbar">

                <label for="buscarCliente">
                    Buscar cliente
                </label>

                <input type="search"
                       id="buscarCliente"
                       placeholder="Nombre o correo electrónico"
                       autocomplete="off">

            </div>


            <div class="appointments-table-wrapper">

                <table class="appointments-table
                              admin-clientes-table">

                    <thead>
                        <tr>
                            <th scope="col">Nombre</th>
                            <th scope="col">Correo</th>
                            <th scope="col">Teléfono</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaClientes">
                        <!-- Datos desde JavaScript -->
                    </tbody>

                </table>

            </div>

            <p id="clientesMessage"
               class="form-message admin-clientes-message"
               role="status"
               aria-live="polite">
            </p>


        </section>


        <!-- FORMULARIO DE EDICIÓN -->
        <section class="admin-panel"
                 id="panelEditarCliente"
                 aria-labelledby="editarClienteTitulo">

            <div class="admin-panel-heading">

                <h2 id="editarClienteTitulo">
                    Información del cliente
                </h2>

                <p>
                    Seleccioná un cliente de la tabla
                    para actualizar sus datos.
                </p>

            </div>


            <form id="editarClienteForm"
                  novalidate>

                <input type="hidden"
                       id="clienteId">

                <!-- NOMBRE -->
                <div class="form-group">

                    <label for="clienteNombre">
                        Nombre completo
                    </label>

                    <input type="text"
                           id="clienteNombre"
                           placeholder="Nombre y apellidos"
                           maxlength="100"
                           required
                           disabled>

                </div>


                <!-- CORREO -->
                <div class="form-group">

                    <label for="clienteCorreo">
                        Correo electrónico
                    </label>

                    <input type="email"
                           id="clienteCorreo"
                           placeholder="Correo del cliente"
                           readonly
                           disabled>

                    <p class="admin-clientes-note">
                        El correo de acceso permanece
                        fijo.
                    </p>

                </div>


                <!-- TELÉFONO -->
                <div class="form-group">

                    <label for="clienteTelefono">
                        Número de teléfono
                    </label>

                    <input type="tel"
                           id="clienteTelefono"
                           placeholder="8888-8888"
                           maxlength="15"
                           disabled>

                    <p class="admin-clientes-note">
                        Opcional. Utilizá ocho dígitos.
                    </p>

                </div>


                <p id="editarClienteMessage"
                   class="form-message"
                   role="status"
                   aria-live="polite">
                </p>


                <div class="admin-form-actions">

                    <button type="button"
                            id="cancelarCliente"
                            class="booking-back-btn"
                            hidden>
                        Cancelar
                    </button>

                    <button type="submit"
                            id="guardarCliente"
                            class="dashboard-primary-btn"
                            disabled>
                        Guardar cambios
                    </button>

                </div>

            </form>

        </section>

    </div>

<script src="<?= BASE_URL ?>/js/clientes.js"></script>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
