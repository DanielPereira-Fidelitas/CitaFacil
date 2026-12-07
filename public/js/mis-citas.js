
/*
 * CITAFÁCIL - MIS CITAS
 * RF-08: Consulta de citas
 * RF-09: Modificación de citas
 * Cancelación de citas
 */

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // ELEMENTOS HTML
    // ==========================================

    const tabla = document.getElementById("misCitasTabla");

    if (!tabla) {
        return;
    }

    const sinCitas = document.getElementById("sinCitas");

    const mensajePrincipal = document.getElementById(
        "misCitasMessage"
    );

    const filtros = document.querySelectorAll(
        ".filter-button[data-filter]"
    );


    // ==========================================
    // ELEMENTOS DEL DIÁLOGO DE MODIFICACIÓN
    // ==========================================

    const dialogoEditar = document.getElementById(
        "editarCitaDialog"
    );

    const formularioEditar = document.getElementById(
        "editarCitaForm"
    );

    const editarId = document.getElementById("editarCitaId");

    const editarServicio = document.getElementById(
        "editarServicio"
    );

    const editarFecha = document.getElementById("editarFecha");

    const editarHora = document.getElementById("editarHora");

    const mensajeEditar = document.getElementById(
        "editarCitaMessage"
    );

    const cerrarEditar = document.getElementById(
        "cerrarEditar"
    );

    const cancelarEditar = document.getElementById(
        "cancelarEditar"
    );

    const botonGuardar = formularioEditar.querySelector(
        'button[type="submit"]'
    );


    // ==========================================
    // VARIABLES
    // ==========================================

    let citas = [];

    let filtroActual = "todas";

    let guardandoCambios = false;

    let consultandoHorarios = false;

    let numeroConsulta = 0;


    // ==========================================
    // CONSULTAR CITAS DESDE MYSQL
    // ==========================================

    async function cargarCitas() {

        mostrarMensaje("Consultando citas...", "info");

        try {

            const respuesta = await fetch(
                BASE_URL + "/cita/listar"
            );

            if (!respuesta.ok) {

                throw new Error(
                    "Error al consultar las citas."
                );
            }

            const datos = await respuesta.json();

            citas = datos.map(function (cita) {

                return {
                    id: Number(cita.id),
                    usuario_id: Number(cita.usuario_id),
                    servicio_id: Number(cita.servicio_id),
                    servicio: cita.servicio,
                    fecha: cita.fecha,
                    hora: cita.hora.substring(0, 5),
                    duracion: Number(cita.duracion),
                    estado: cita.estado
                };
            });

            limpiarMensaje();

            renderizarCitas();

            return true;

        } catch (error) {

            console.error(error);

            citas = [];

            tabla.replaceChildren();

            sinCitas.hidden = true;

            mostrarMensaje(
                "No fue posible consultar las citas."
            );

            return false;
        }
    }


    // ==========================================
    // FUNCIONES DE FECHA Y HORA
    // ==========================================

    function fechaActual() {

        const hoy = new Date();

        const partes = new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Costa_Rica",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(hoy);

        const anio = partes.find(
            parte => parte.type === "year"
        ).value;

        const mes = partes.find(
            parte => parte.type === "month"
        ).value;

        const dia = partes.find(
            parte => parte.type === "day"
        ).value;

        return `${anio}-${mes}-${dia}`;
    }


    function convertirFecha(fecha) {

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return new Date(anio, mes - 1, dia);
    }


    function mostrarFecha(fecha) {

        return new Intl.DateTimeFormat("es-CR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(convertirFecha(fecha));
    }


    function horaAMinutos(hora) {

        const [horas, minutos] = hora.split(":").map(Number);

        return horas * 60 + minutos;
    }


    function minutosAHora(total) {

        const horas = Math.floor(total / 60);

        const minutos = total % 60;

        return String(horas).padStart(2, "0") +
            ":" +
            String(minutos).padStart(2, "0");
    }


    function mostrarHora(hora) {

        const [horas, minutos] = hora.split(":").map(Number);

        const hora12 = horas % 12 || 12;

        const periodo = horas >= 12 ? "p. m." : "a. m.";

        return hora12 + ":" +
            String(minutos).padStart(2, "0") +
            " " + periodo;
    }


    function inicioCita(cita) {

        return new Date(
            cita.fecha + "T" + cita.hora + ":00-06:00"
        );
    }


    function finCita(cita) {

        return minutosAHora(
            horaAMinutos(cita.hora) + cita.duracion
        );
    }


    // ==========================================
    // ESTADOS DE LAS CITAS
    // ==========================================

    function estadoVisual(cita) {

        switch (cita.estado) {

            case "confirmada":
                return "Confirmada";

            case "pendiente":
                return "Pendiente";

            case "completada":
                return "Completada";

            case "cancelada":
                return "Cancelada";

            default:
                return "Desconocido";
        }
    }


    function puedeModificar(cita) {

        return (
            cita.estado === "confirmada" ||
            cita.estado === "pendiente"
        ) && inicioCita(cita) > new Date();
    }


    // ==========================================
    // MENSAJES PRINCIPALES
    // ==========================================

    function mostrarMensaje(texto, tipo = "error") {

        mensajePrincipal.textContent = texto;

        mensajePrincipal.className =
            "form-message " + tipo;
    }


    function limpiarMensaje() {

        mensajePrincipal.textContent = "";

        mensajePrincipal.className = "form-message";
    }


    // ==========================================
    // MENSAJES DEL DIÁLOGO
    // ==========================================

    function mostrarMensajeEditar(texto, tipo = "error") {

        mensajeEditar.textContent = texto;

        mensajeEditar.className =
            "form-message " + tipo;
    }


    function limpiarMensajeEditar() {

        mensajeEditar.textContent = "";

        mensajeEditar.className = "form-message";
    }


    // ==========================================
    // FILTRAR CITAS
    // ==========================================

    function filtrarCitas() {

        return citas.filter(function (cita) {

            switch (filtroActual) {

                case "proximas":

                    return puedeModificar(cita);

                case "completadas":

                    return cita.estado === "completada";

                case "canceladas":

                    return cita.estado === "cancelada";

                default:

                    return true;
            }
        });
    }


    // ==========================================
    // CREAR CELDAS DE LA TABLA
    // ==========================================

    function crearCelda(fila, texto) {

        const celda = document.createElement("td");

        celda.textContent = texto;

        fila.appendChild(celda);

        return celda;
    }


    // ==========================================
    // MOSTRAR CITAS EN LA TABLA
    // ==========================================

    function renderizarCitas() {

        tabla.replaceChildren();

        const citasFiltradas = filtrarCitas();

        sinCitas.hidden = citasFiltradas.length !== 0;

        citasFiltradas.forEach(function (cita) {

            const fila = document.createElement("tr");


            // Servicio

            const celdaServicio = crearCelda(
                fila,
                cita.servicio
            );

            celdaServicio.dataset.label = "Servicio";


            // Fecha

            const celdaFecha = crearCelda(
                fila,
                mostrarFecha(cita.fecha)
            );

            celdaFecha.dataset.label = "Fecha";


            // Hora de inicio y finalización

            const horario =
                mostrarHora(cita.hora) +
                " - " +
                mostrarHora(finCita(cita));

            const celdaHora = crearCelda(
                fila,
                horario
            );

            celdaHora.dataset.label = "Hora";


            // Estado

            const celdaEstado = document.createElement("td");

            celdaEstado.dataset.label = "Estado";

            const etiqueta = document.createElement("span");

            etiqueta.className =
                "appointment-status " + cita.estado;

            etiqueta.textContent = estadoVisual(cita);

            celdaEstado.appendChild(etiqueta);

            fila.appendChild(celdaEstado);


            // Acciones

            const celdaAcciones = document.createElement("td");

            celdaAcciones.dataset.label = "Acciones";

            if (puedeModificar(cita)) {

                const acciones = document.createElement("div");

                acciones.className = "appointment-actions";


                // Botón Modificar

                const botonModificar = document.createElement(
                    "button"
                );

                botonModificar.type = "button";

                botonModificar.className =
                    "appointment-action edit";

                botonModificar.textContent = "Modificar";

                botonModificar.addEventListener(
                    "click",
                    function () {

                        abrirEditar(cita.id);
                    }
                );


                // Botón Cancelar

                const botonCancelar = document.createElement(
                    "button"
                );

                botonCancelar.type = "button";

                botonCancelar.className =
                    "appointment-action cancel";

                botonCancelar.textContent = "Cancelar";

                botonCancelar.addEventListener("click", function () {
                    abrirCancelar(cita.id);
                });


                acciones.appendChild(botonModificar);

                acciones.appendChild(botonCancelar);

                celdaAcciones.appendChild(acciones);

            } else {

                const texto = document.createElement("span");

                texto.className = "appointment-no-action";

                texto.textContent = "Sin acciones disponibles";

                celdaAcciones.appendChild(texto);
            }

            fila.appendChild(celdaAcciones);

            tabla.appendChild(fila);
        });
    }


    // ==========================================
    // ABRIR DIÁLOGO DE MODIFICACIÓN
    // ==========================================

    async function abrirEditar(citaId) {

        limpiarMensaje();

        const cita = citas.find(function (item) {

            return item.id === citaId;
        });

        if (!cita || !puedeModificar(cita)) {

            mostrarMensaje(
                "No es posible modificar esta cita."
            );

            return;
        }

        limpiarMensajeEditar();

        editarId.value = cita.id;

        editarServicio.value = cita.servicio;

        editarFecha.min = fechaActual();

        editarFecha.value = cita.fecha;

        dialogoEditar.showModal();

        await cargarHorariosEditar(cita.hora);
    }


    // ==========================================
    // CERRAR DIÁLOGO DE MODIFICACIÓN
    // ==========================================

    function cerrarDialogoEditar() {

        if (guardandoCambios) {
            return;
        }

        numeroConsulta++;

        consultandoHorarios = false;

        dialogoEditar.close();

        formularioEditar.reset();

        limpiarMensajeEditar();
    }


    // ==========================================
    // LIMPIAR SELECT DE HORARIOS
    // ==========================================

    function limpiarHorarios(texto) {

        editarHora.replaceChildren();

        const opcion = document.createElement("option");

        opcion.value = "";

        opcion.textContent = texto;

        editarHora.appendChild(opcion);
    }


    // ==========================================
    // CONSULTAR HORARIOS DISPONIBLES
    // ==========================================

    async function cargarHorariosEditar(horaOriginal = "") {

        const consultaActual = ++numeroConsulta;

        consultandoHorarios = false;

        limpiarMensajeEditar();

        limpiarHorarios("Seleccioná un horario");

        editarHora.disabled = true;

        botonGuardar.disabled = true;

        const citaId = editarId.value;

        const fecha = editarFecha.value;

        if (!citaId || !fecha) {

            mostrarMensajeEditar(
                "Seleccioná una fecha."
            );

            return;
        }

        if (fecha < fechaActual()) {

            mostrarMensajeEditar(
                "No podés seleccionar una fecha anterior a hoy."
            );

            return;
        }

        consultandoHorarios = true;

        limpiarHorarios("Consultando horarios...");

        try {

            const parametros = new URLSearchParams();

            parametros.append("cita_id", citaId);

            parametros.append("fecha", fecha);

            const respuesta = await fetch(
                BASE_URL +
                "/cita/disponibilidad?" +
                parametros.toString()
            );

            if (!respuesta.ok) {

                throw new Error(
                    "Error al consultar los horarios."
                );
            }

            const resultado = await respuesta.json();

            // Evitar mostrar resultados de consultas anteriores

            if (consultaActual !== numeroConsulta ||
                !dialogoEditar.open) {

                return;
            }

            limpiarHorarios("Seleccioná un horario");

            if (!resultado.success) {

                mostrarMensajeEditar(resultado.message);

                return;
            }

            if (resultado.horarios.length === 0) {

                limpiarHorarios("No hay horarios disponibles");

                mostrarMensajeEditar(
                    "No hay horarios disponibles para esta fecha."
                );

                return;
            }

            const cita = citas.find(function (item) {

                return item.id === Number(citaId);
            });

            if (!cita) {
                return;
            }

            resultado.horarios.forEach(function (hora) {

                const opcion = document.createElement("option");

                const horaFin = minutosAHora(
                    horaAMinutos(hora) + cita.duracion
                );

                opcion.value = hora;

                opcion.textContent =
                    mostrarHora(hora) +
                    " - " +
                    mostrarHora(horaFin);

                editarHora.appendChild(opcion);
            });

            // Seleccionar la hora original si está disponible

            if (resultado.horarios.includes(horaOriginal)) {

                editarHora.value = horaOriginal;
            }

            editarHora.disabled = false;

            botonGuardar.disabled = !editarHora.value;

        } catch (error) {

            console.error(error);

            if (consultaActual !== numeroConsulta ||
                !dialogoEditar.open) {

                return;
            }

            limpiarHorarios("Seleccioná un horario");

            mostrarMensajeEditar(
                "No fue posible consultar los horarios disponibles."
            );

        } finally {

            if (consultaActual === numeroConsulta) {

                consultandoHorarios = false;
            }
        }
    }


    // ==========================================
    // GUARDAR MODIFICACIÓN DE LA CITA
    // ==========================================

    formularioEditar.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (guardandoCambios || consultandoHorarios) {

                return;
            }

            limpiarMensajeEditar();

            const citaId = editarId.value;

            const fecha = editarFecha.value;

            const hora = editarHora.value;

            // Validar campos obligatorios

            if (!citaId || !fecha || !hora) {

                mostrarMensajeEditar(
                    "Todos los campos son obligatorios."
                );

                return;
            }

            if (fecha < fechaActual()) {

                mostrarMensajeEditar(
                    "La fecha seleccionada no es válida."
                );

                return;
            }

            const cita = citas.find(function (item) {

                return item.id === Number(citaId);
            });

            if (!cita || !puedeModificar(cita)) {

                mostrarMensajeEditar(
                    "No es posible modificar esta cita."
                );

                return;
            }

            // Verificar que existan cambios

            if (fecha === cita.fecha && hora === cita.hora) {

                mostrarMensajeEditar(
                    "Debés seleccionar una fecha u horario diferente."
                );

                return;
            }

            // Preparar datos para PHP

            const datos = new FormData();

            datos.append("cita_id", citaId);

            datos.append("fecha", fecha);

            datos.append("hora", hora);

            // Deshabilitar controles durante la solicitud

            guardandoCambios = true;

            botonGuardar.disabled = true;

            editarFecha.disabled = true;

            editarHora.disabled = true;

            cerrarEditar.disabled = true;

            cancelarEditar.disabled = true;

            botonGuardar.textContent = "Guardando...";

            try {

                const respuesta = await fetch(
                    BASE_URL + "/cita/modificar",
                    {
                        method: "POST",
                        body: datos
                    }
                );

                if (!respuesta.ok) {

                    throw new Error(
                        "Error al modificar la cita."
                    );
                }

                const resultado = await respuesta.json();

                if (resultado.success) {

                    guardandoCambios = false;

                    cerrarDialogoEditar();

                    const actualizado = await cargarCitas();

                    if (actualizado) {

                        mostrarMensaje(
                            resultado.message,
                            "success"
                        );

                    } else {

                        mostrarMensaje(
                            "La cita fue modificada, pero no fue posible actualizar el listado. Recargá la página."
                        );
                    }

                } else {

                    await cargarHorariosEditar();

                    mostrarMensajeEditar(resultado.message);
                }

            } catch (error) {

                console.error(error);

                mostrarMensajeEditar(
                    "No fue posible confirmar el resultado. Cerrá la ventana y recargá la página antes de volver a intentarlo."
                );

                limpiarHorarios("Recargá la página");

            } finally {

                guardandoCambios = false;

                editarFecha.disabled = false;

                editarHora.disabled =
                    editarHora.options.length <= 1;

                cerrarEditar.disabled = false;

                cancelarEditar.disabled = false;

                botonGuardar.disabled = !editarHora.value;

                botonGuardar.textContent = "Guardar cambios";
            }
        }
    );


    // ==========================================
    // EVENTOS DEL DIÁLOGO DE MODIFICACIÓN
    // ==========================================

    editarFecha.addEventListener(
        "change",
        async function () {

            await cargarHorariosEditar();
        }
    );


    editarHora.addEventListener(
        "change",
        function () {

            limpiarMensajeEditar();

            botonGuardar.disabled =
                !editarHora.value ||
                consultandoHorarios ||
                guardandoCambios;
        }
    );


    cerrarEditar.addEventListener(
        "click",
        cerrarDialogoEditar
    );


    cancelarEditar.addEventListener(
        "click",
        cerrarDialogoEditar
    );


    dialogoEditar.addEventListener(
        "cancel",
        function (event) {

            event.preventDefault();

            cerrarDialogoEditar();
        }
    );


    // ==========================================
    // CANCELACIÓN DE CITAS
    // ==========================================

    const dialogoCancelar = document.getElementById("cancelarCitaDialog");
    const detalleCancelar = document.getElementById("cancelarCitaDetalle");
    const cerrarCancelar = document.getElementById("cerrarCancelar");
    const volverCancelar = document.getElementById("volverCancelar");
    const confirmarCancelacion = document.getElementById("confirmarCancelacion");
    let citaParaCancelar = null;
    let cancelando = false;

    function abrirCancelar(id) {
        const cita = citas.find(item => item.id === Number(id));
        if (!cita || !puedeModificar(cita)) {
            mostrarMensaje("No es posible cancelar esta cita.");
            return;
        }
        limpiarMensaje();
        citaParaCancelar = cita.id;
        detalleCancelar.textContent = cita.servicio + " - " +
            mostrarFecha(cita.fecha) + " - " + mostrarHora(cita.hora);
        dialogoCancelar.showModal();
    }

    function cerrarDialogoCancelar() {
        if (cancelando) return;
        citaParaCancelar = null;
        dialogoCancelar.close();
    }

    cerrarCancelar.addEventListener("click", cerrarDialogoCancelar);
    volverCancelar.addEventListener("click", cerrarDialogoCancelar);
    dialogoCancelar.addEventListener("cancel", function (event) {
        event.preventDefault();
        cerrarDialogoCancelar();
    });

    confirmarCancelacion.addEventListener("click", async function () {
        if (cancelando || !citaParaCancelar) return;
        cancelando = true;
        confirmarCancelacion.disabled = true;
        cerrarCancelar.disabled = true;
        volverCancelar.disabled = true;
        confirmarCancelacion.textContent = "Cancelando...";

        const datos = new FormData();
        datos.append("cita_id", citaParaCancelar);

        try {
            const respuesta = await fetch(BASE_URL + "/cita/cancelar", {
                method: "POST",
                body: datos
            });
            if (!respuesta.ok) throw new Error("Error de solicitud");
            const resultado = await respuesta.json();
            cancelando = false;
            cerrarDialogoCancelar();
            const actualizado = await cargarCitas();
            if (resultado.success) {
                mostrarMensaje(actualizado ? resultado.message :
                    "Cita cancelada. Recargá la página para actualizar el listado.",
                    "success");
            } else {
                mostrarMensaje(resultado.message);
            }
        } catch (error) {
            console.error(error);
            cancelando = false;
            cerrarDialogoCancelar();
            await cargarCitas();
            mostrarMensaje("No fue posible confirmar la cancelación. Revisá el estado de la cita antes de volver a intentarlo.");
        } finally {
            cancelando = false;
            confirmarCancelacion.disabled = false;
            cerrarCancelar.disabled = false;
            volverCancelar.disabled = false;
            confirmarCancelacion.textContent = "Sí, cancelar cita";
        }
    });

    // ==========================================
    // EVENTOS DE LOS FILTROS
    // ==========================================

    filtros.forEach(function (boton) {

        boton.addEventListener("click", function () {

            filtroActual = boton.dataset.filter;

            filtros.forEach(function (item) {

                item.classList.remove("active");

                item.setAttribute(
                    "aria-pressed",
                    "false"
                );
            });

            boton.classList.add("active");

            boton.setAttribute(
                "aria-pressed",
                "true"
            );

            renderizarCitas();
        });
    });


    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    cargarCitas();

});
