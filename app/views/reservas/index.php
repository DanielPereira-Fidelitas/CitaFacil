<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <section class="dashboard-welcome">

        <div>
            <p class="dashboard-eyebrow">
                MIS RESERVACIONES
            </p>

            <h1>Reservar una cita</h1>

            <p>
                Elegí un servicio, consultá
                los horarios disponibles y
                confirmá tu reserva.
            </p>
        </div>

    </section>


    <section class="booking-card"
             aria-label="Formulario de reservación">

        <!-- BARRA DE PROGRESO -->
        <div class="booking-progress">

            <div class="booking-progress-heading">
                <h2>Nueva reservación</h2>
                <span id="stepCounter">
                    Paso 1 de 4
                </span>
            </div>

            <ol class="booking-steps"
                aria-label="Progreso de la reservación">

                <li class="booking-progress-step active"
                    data-step-indicator="1">
                    <span>1</span>
                    Servicio
                </li>

                <li class="booking-progress-step"
                    data-step-indicator="2">
                    <span>2</span>
                    Fecha
                </li>

                <li class="booking-progress-step"
                    data-step-indicator="3">
                    <span>3</span>
                    Horario
                </li>

                <li class="booking-progress-step"
                    data-step-indicator="4">
                    <span>4</span>
                    Confirmación
                </li>

            </ol>
        </div>


        <form id="reservaForm" novalidate>

            <!-- PASO 1 -->
            <section class="booking-step"
                     data-step="1">

                <div class="booking-step-heading">
                    <h3>Seleccioná un servicio</h3>
                    <p>
                        Estos servicios son
                        configurados por el
                        administrador del negocio.
                    </p>
                </div>

                <fieldset class="service-fieldset">

                    <legend class="visually-hidden">
                        Servicios disponibles
                    </legend>

                    <div class="service-options">
                        <!-- Servicios desde JavaScript -->
                    </div>

                </fieldset>

            </section>


            <!-- PASO 2 -->
            <section class="booking-step"
                     data-step="2"
                     hidden>

                <div class="booking-step-heading">
                    <h3>Elegí el día</h3>
                    <p>
                        Solo podrás reservar en
                        los días de atención del
                        negocio.
                    </p>
                </div>

                <div class="booking-date-field">

                    <label for="fechaReserva">
                        Fecha de la cita
                    </label>

                    <input type="date"
                           id="fechaReserva"
                           required>

                </div>

                <p class="booking-help">
                    Los días cerrados no permiten
                    reservas. Los horarios se
                    muestran en el siguiente paso.
                </p>

            </section>


            <!-- PASO 3 -->
            <section class="booking-step"
                     data-step="3"
                     hidden>

                <div class="booking-step-heading">
                    <h3>Elegí un horario disponible</h3>

                    <p>
                        Se consideran apertura,
                        cierre, descansos y otras
                        citas registradas.
                    </p>
                </div>

                <div class="time-options"
                     id="horariosDisponibles">
                    <!-- Horarios desde JavaScript -->
                </div>

                <p class="booking-help">
                    Si no encontrás disponibilidad,
                    podés registrar una solicitud
                    en
                    <a href="<?= BASE_URL ?>/espera/index">
                        Lista de espera
                    </a>.
                </p>

            </section>


            <!-- PASO 4 -->
            <section class="booking-step"
                     data-step="4"
                     hidden>

                <div class="booking-step-heading">
                    <h3>Confirmá tu reservación</h3>
                    <p>
                        Revisá los detalles antes
                        de guardar la cita.
                    </p>
                </div>

                <div class="booking-summary">

                    <div class="booking-summary-row">
                        <span>Negocio</span>
                        <strong>Estudio Nube</strong>
                    </div>

                    <div class="booking-summary-row">
                        <span>Servicio</span>
                        <strong id="resumenServicio">
                            —
                        </strong>
                    </div>

                    <div class="booking-summary-row">
                        <span>Duración</span>
                        <strong id="resumenDuracion">
                            —
                        </strong>
                    </div>

                    <div class="booking-summary-row">
                        <span>Fecha</span>
                        <strong id="resumenFecha">
                            —
                        </strong>
                    </div>

                    <div class="booking-summary-row">
                        <span>Horario</span>
                        <strong id="resumenHorario">
                            —
                        </strong>
                    </div>

                </div>

            </section>


            <!-- MENSAJES -->
            <p id="reservaMessage"
               class="form-message"
               role="status"
               aria-live="polite">
            </p>


            <!-- NAVEGACIÓN -->
            <div class="booking-actions">

                <button type="button"
                        class="booking-back-btn"
                        id="btnAnterior"
                        disabled>
                    Anterior
                </button>

                <button type="button"
                        class="dashboard-primary-btn"
                        id="btnSiguiente">
                    Siguiente
                </button>

                <button type="submit"
                        class="dashboard-primary-btn"
                        id="btnConfirmar"
                        hidden>
                    Confirmar cita
                </button>

            </div>

        </form>

    </section>
    
<script src="<?= BASE_URL ?>/js/reserva.js"></script>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
