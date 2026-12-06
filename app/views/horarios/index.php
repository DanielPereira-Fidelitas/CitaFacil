<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <!-- ENCABEZADO -->
    <section class="dashboard-welcome">

        <div>

            <p class="dashboard-eyebrow">
                ADMINISTRACIÓN
            </p>

            <h1>Configuración de horarios</h1>

            <p>
                Definí los días y horarios
                de atención de Estudio Nube.
            </p>

        </div>

    </section>


    <!-- RESUMEN -->
    <section class="admin-horarios-summary">

        <article class="summary-card">

            <span class="summary-label">
                Días de atención
            </span>

            <strong id="totalDiasAbiertos">
                0
            </strong>

            <p>Días habilitados por semana</p>

        </article>

        <article class="summary-card">

            <span class="summary-label">
                Días cerrados
            </span>

            <strong id="totalDiasCerrados">
                0
            </strong>

            <p>Días sin atención</p>

        </article>

    </section>


    <!-- CONFIGURACIÓN SEMANAL -->
    <section class="admin-panel admin-horarios-panel"
             aria-labelledby="horariosTitulo">

        <div class="admin-panel-heading">

            <h2 id="horariosTitulo">
                Horario semanal
            </h2>

            <p>
                Activá los días de atención y
                configurá las horas de apertura,
                cierre y descanso.
            </p>

        </div>


        <form id="horariosForm" novalidate>

            <div class="schedule-column-headings"
                 aria-hidden="true">

                <span>Día</span>
                <span>Apertura</span>
                <span>Cierre</span>
                <span>Inicio descanso</span>
                <span>Fin descanso</span>

            </div>


            <div id="horariosDias"
                 class="schedule-days">

                <!-- JavaScript cargará
                     los siete días -->

            </div>


            <p class="schedule-help">

                Utilizá horarios en intervalos
                de 30 minutos.

                Para un día sin descanso,
                dejá vacíos ambos campos
                de descanso.

            </p>


            <p id="horariosMessage"
               class="form-message schedule-message"
               role="status"
               aria-live="polite">
            </p>


            <div class="schedule-actions">

                <button type="button"
                        id="descartarHorarios"
                        class="booking-back-btn">
                    Descartar cambios
                </button>

                <button type="submit"
                        id="guardarHorarios"
                        class="dashboard-primary-btn">
                    Guardar horarios
                </button>

            </div>

        </form>

    </section>


    <!-- INFORMACIÓN -->
    <section class="admin-panel schedule-info">

        <h2>Información importante</h2>

        <p>
            Los horarios configurados definen
            cuándo puede atender Estudio Nube.
        </p>

        <p>
            Las citas que ya fueron registradas
            no se cancelan automáticamente al
            cambiar estos horarios.
        </p>

    </section>
<script src="<?= BASE_URL ?>/js/admin-horarios.js"></script>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
