<?php require_once '../app/views/layouts/panel_header.php'; ?>

    <!-- ENCABEZADO -->
    <section class="dashboard-welcome">

        <div>

            <p class="dashboard-eyebrow">
                ADMINISTRACIÓN
            </p>

            <h1>Recordatorios de citas</h1>

            <p>
                Conocé cómo se notificará a
                los clientes antes de sus
                próximas reservaciones.
            </p>

        </div>

    </section>


    <!-- TARJETAS INFORMATIVAS -->
    <section class="dashboard-summary"
             aria-label="Resumen del módulo">

        <article class="summary-card">

            <span class="summary-label">
                Canal de notificación
            </span>

            <strong>Correo</strong>

            <p>
                Mensajes enviados al email
                registrado por el cliente.
            </p>

        </article>


        <article class="summary-card">

            <span class="summary-label">
                Anticipación propuesta
            </span>

            <strong>24 h</strong>

            <p>
                Ejemplo de envío previo
                a la cita programada.
            </p>

        </article>


        <article class="summary-card">

            <span class="summary-label">
                Integración de envíos
            </span>

            <strong>Pendiente</strong>

            <p>
                Se implementará con
                PHP y el servicio de correo.
            </p>

        </article>

    </section>


    <!-- AVISO DE DEMOSTRACIÓN -->
    <section class="reminders-notice"
             aria-label="Estado de la funcionalidad">

        <div>
            <strong>
                Vista de demostración
            </strong>

            <p>
                Esta pantalla muestra el diseño
                previsto para los recordatorios.
                Todavía no se envían correos
                electrónicos ni se programan
                notificaciones reales.
            </p>
        </div>

    </section>


    <div class="reminders-layout">

        <!-- VISTA PREVIA DEL CORREO -->
        <section class="admin-panel"
                 aria-labelledby="previewTitulo">

            <div class="admin-panel-heading">

                <h2 id="previewTitulo">
                    Vista previa del correo
                </h2>

                <p>
                    Ejemplo del mensaje que
                    recibiría un cliente antes
                    de su reservación.
                </p>

            </div>


            <div class="reminders-email-preview">

                <div class="reminders-email-top">

                    <span class="reminders-email-icon">
                        CF
                    </span>

                    <div>
                        <strong>CitaFácil</strong>

                        <span>
                            Notificaciones de Estudio Nube
                        </span>
                    </div>

                </div>


                <div class="reminders-email-meta">

                    <p>
                        <strong>Para:</strong>
                        correo@cliente.com
                    </p>

                    <p>
                        <strong>Asunto:</strong>
                        Recordatorio de tu cita
                        en Estudio Nube
                    </p>

                </div>


                <div class="reminders-email-body">

                    <p>Hola, [nombre del cliente]:</p>

                    <p>
                        Te recordamos que tenés
                        una cita programada en
                        <strong>Estudio Nube</strong>.
                    </p>


                    <div class="reminders-email-details">

                        <div>
                            <span>Servicio</span>
                            <strong>
                                [Nombre del servicio]
                            </strong>
                        </div>

                        <div>
                            <span>Fecha</span>
                            <strong>
                                [Fecha de la cita]
                            </strong>
                        </div>

                        <div>
                            <span>Hora</span>
                            <strong>
                                [Hora de la cita]
                            </strong>
                        </div>

                        <div>
                            <span>Duración</span>
                            <strong>
                                [Duración del servicio]
                            </strong>
                        </div>

                    </div>


                    <p>
                        Si necesitás cambiar
                        o cancelar tu cita,
                        ingresá a CitaFácil
                        antes del horario programado.
                    </p>

                    <p>
                        ¡Te esperamos!
                    </p>

                    <p>
                        <strong>
                            Equipo de Estudio Nube
                        </strong>
                    </p>

                </div>


                <div class="reminders-email-footer">
                    Mensaje ilustrativo.
                    No corresponde a un envío real.
                </div>

            </div>

        </section>


        <!-- FUNCIONAMIENTO -->
        <section class="admin-panel"
                 aria-labelledby="funcionamientoTitulo">

            <div class="admin-panel-heading">

                <h2 id="funcionamientoTitulo">
                    Funcionamiento previsto
                </h2>

                <p>
                    Proceso de notificación
                    que se integrará en
                    la versión final.
                </p>

            </div>


            <ol class="reminders-process">

                <li>
                    <span class="reminders-process-number">
                        01
                    </span>

                    <div>
                        <h3>Consultar las citas</h3>

                        <p>
                            El sistema identifica
                            las reservaciones
                            próximas y vigentes.
                        </p>
                    </div>
                </li>


                <li>
                    <span class="reminders-process-number">
                        02
                    </span>

                    <div>
                        <h3>Verificar el estado</h3>

                        <p>
                            Las citas canceladas
                            no deben generar
                            recordatorios.
                        </p>
                    </div>
                </li>


                <li>
                    <span class="reminders-process-number">
                        03
                    </span>

                    <div>
                        <h3>Preparar el mensaje</h3>

                        <p>
                            Se incorporan el nombre,
                            servicio, fecha y hora
                            de cada reservación.
                        </p>
                    </div>
                </li>


                <li>
                    <span class="reminders-process-number">
                        04
                    </span>

                    <div>
                        <h3>Enviar el correo</h3>

                        <p>
                            PHP gestionará el envío
                            mediante un servicio
                            de correo electrónico.
                        </p>
                    </div>
                </li>


                <li>
                    <span class="reminders-process-number">
                        05
                    </span>

                    <div>
                        <h3>Registrar el resultado</h3>

                        <p>
                            La base de datos podrá
                            conservar el estado del
                            recordatorio para evitar
                            envíos duplicados.
                        </p>
                    </div>
                </li>

            </ol>

        </section>

    </div>


    <!-- EJEMPLO DEL SEGUIMIENTO -->
    <section class="admin-panel reminders-history"
             aria-labelledby="historialTitulo">

        <div class="admin-panel-heading">

            <h2 id="historialTitulo">
                Seguimiento de recordatorios
            </h2>

            <p>
                Ejemplo visual de cómo se
                presentará la información
                de próximas notificaciones.
            </p>

        </div>


        <div class="appointments-table-wrapper">

            <table class="appointments-table
                          reminders-table">

                <thead>
                    <tr>
                        <th scope="col">Cliente</th>
                        <th scope="col">Servicio</th>
                        <th scope="col">Fecha de cita</th>
                        <th scope="col">Canal</th>
                        <th scope="col">Estado</th>
                    </tr>
                </thead>

                <tbody>

                    <tr>
                        <td>
                            <strong>
                                Usuario de prueba
                            </strong>
                            <span>
                                usuario@prueba.com
                            </span>
                        </td>

                        <td>
                            Corte de cabello
                        </td>

                        <td>
                            14/11/2026
                        </td>

                        <td>
                            Correo electrónico
                        </td>

                        <td>
                            <span class="status status-pending">
                                Demostración
                            </span>
                        </td>
                    </tr>


                    <tr>
                        <td>
                            <strong>
                                Usuario de prueba
                            </strong>
                            <span>
                                usuario@prueba.com
                            </span>
                        </td>

                        <td>
                            Tratamiento capilar
                        </td>

                        <td>
                            20/11/2026
                        </td>

                        <td>
                            Correo electrónico
                        </td>

                        <td>
                            <span class="status status-pending">
                                Demostración
                            </span>
                        </td>
                    </tr>

                </tbody>

            </table>

        </div>



    </section>

<?php require_once '../app/views/layouts/panel_footer.php'; ?>
