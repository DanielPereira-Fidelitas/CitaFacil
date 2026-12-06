<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                MIS RESERVACIONES
            </p>

            <h1>Mis citas</h1>

            <p>
                Consultá tus reservaciones,
                modificá las próximas o
                cancelalas cuando sea necesario.
            </p>
        </div>

        <a href="<?= BASE_URL ?>/reserva/index"
           class="dashboard-primary-btn">
            + Nueva reserva
        </a>

    </section>


    <!-- LISTADO DE CITAS -->
    <section class="my-appointments-card"
             aria-labelledby="misCitasTitulo">

        <div class="my-appointments-header">

            <div>
                <h2 id="misCitasTitulo">
                    Historial de reservaciones
                </h2>

                <p>
                    Solo se muestran las citas
                    asociadas a tu cuenta.
                </p>
            </div>


            <!-- FILTROS -->
            <div class="appointment-filters"
                 aria-label="Filtrar citas">

                <button type="button"
                        class="filter-button active"
                        data-filter="todas"
                        aria-pressed="true">
                    Todas
                </button>

                <button type="button"
                        class="filter-button"
                        data-filter="proximas"
                        aria-pressed="false">
                    Próximas
                </button>

                <button type="button"
                        class="filter-button"
                        data-filter="completadas"
                        aria-pressed="false">
                    Completadas
                </button>

                <button type="button"
                        class="filter-button"
                        data-filter="canceladas"
                        aria-pressed="false">
                    Canceladas
                </button>

            </div>

        </div>


        <!-- TABLA -->
        <div class="appointments-table-wrapper">

            <table class="appointments-table">

                <thead>
                    <tr>
                        <th scope="col">Servicio</th>
                        <th scope="col">Fecha</th>
                        <th scope="col">Hora</th>
                        <th scope="col">Estado</th>
                        <th scope="col">Acciones</th>
                    </tr>
                </thead>

                <tbody id="misCitasTabla">
                    <!-- Datos desde JavaScript -->
                </tbody>

            </table>

        </div>


        <!-- SIN RESULTADOS -->
        <div class="empty-appointments"
             id="sinCitas"
             hidden>

            <h3>No hay citas en esta sección</h3>

            <p>
                Podés consultar otro filtro
                o crear una nueva reservación.
            </p>

            <a href="<?= BASE_URL ?>/reserva/index"
               class="dashboard-primary-btn">
                Reservar cita
            </a>

        </div>


        <p id="misCitasMessage"
           class="form-message"
           role="status"
           aria-live="polite">
        </p>


    </section>

<dialog class="appointment-dialog"
id="editarCitaDialog"
aria-labelledby="tituloEditarCita">

        <div class="dialog-header">

<div>
    <h2 id="tituloEditarCita">
        Modificar cita
    </h2>

    <p>
        Elegí otra fecha y horario
        disponible para tu servicio.
    </p>
</div>

<button type="button"
        class="dialog-close"
        id="cerrarEditar"
        aria-label="Cerrar">
    ×
</button>

        </div>


        <form id="editarCitaForm" novalidate>

<div class="dialog-body">

    <input type="hidden"
           id="editarCitaId">


    <div class="form-group">

        <label for="editarServicio">
            Servicio reservado
        </label>

        <input type="text"
               id="editarServicio"
               readonly>

    </div>


    <div class="form-group">

        <label for="editarFecha">
            Nueva fecha
        </label>

        <input type="date"
               id="editarFecha"
               required>

    </div>


    <div class="form-group">

        <label for="editarHora">
            Nuevo horario
        </label>

        <select id="editarHora" required>

            <option value="">
                Seleccioná un horario
            </option>

        </select>

    </div>


    <p id="editarCitaMessage"
       class="form-message"
       role="status"
       aria-live="polite">
    </p>

</div>


<div class="dialog-actions">

    <button type="button"
            class="booking-back-btn"
            id="cancelarEditar">
        Volver
    </button>

    <button type="submit"
            class="dashboard-primary-btn">
        Guardar cambios
    </button>

</div>

        </form>

    </dialog>

<dialog class="appointment-dialog"
id="cancelarCitaDialog"
aria-labelledby="tituloCancelarCita">

        <div class="dialog-header">

<div>
    <h2 id="tituloCancelarCita">
        Cancelar cita
    </h2>

    <p>
        Confirmá que querés liberar
        este horario.
    </p>
</div>

<button type="button"
        class="dialog-close"
        id="cerrarCancelar"
        aria-label="Cerrar">
    ×
</button>

        </div>


        <div class="dialog-body">

<p class="cancel-warning">
    Esta acción cambiará el estado de
    la cita a Cancelada. El horario
    quedará disponible para otras
    reservaciones.
</p>

<p class="cancel-detail"
   id="cancelarCitaDetalle">
</p>

        </div>


        <div class="dialog-actions">

<button type="button"
        class="booking-back-btn"
        id="volverCancelar">
    Volver
</button>

<button type="button"
        class="cancel-confirm-button"
        id="confirmarCancelacion">
    Sí, cancelar cita
</button>

        </div>

    </dialog>
<script src="<?= BASE_URL ?>/js/mis-citas.js"></script>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
