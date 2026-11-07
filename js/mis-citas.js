
/*
 * CITAFÁCIL - MIS CITAS
 * Avance 2 - Frontend de demostración
 *
 * Funcionalidades:
 * - Consultar citas propias.
 * - Filtrar por estado.
 * - Modificar fecha y horario.
 * - Cancelar reservaciones.
 *
 * Horario fijo de demostración.
 * No necesita horarios-compartidos.js.
 */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // ==========================================
    // CONFIGURACIÓN
    // ==========================================

    const NEGOCIO = "Estudio Nube";
    const CLAVE_CITAS = "citafacilCitasDemo";

    const APERTURA = 9 * 60;
    const CIERRE = 17 * 60;
    const DESCANSO_INICIO = 12 * 60;
    const DESCANSO_FIN = 13 * 60;
    const INTERVALO = 30;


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


    // DIÁLOGO DE MODIFICACIÓN
    const dialogoEditar = document.getElementById(
        "editarCitaDialog"
    );

    const formularioEditar = document.getElementById(
        "editarCitaForm"
    );

    const editarId = document.getElementById(
        "editarCitaId"
    );

    const editarServicio = document.getElementById(
        "editarServicio"
    );

    const editarFecha = document.getElementById(
        "editarFecha"
    );

    const editarHora = document.getElementById(
        "editarHora"
    );

    const mensajeEditar = document.getElementById(
        "editarCitaMessage"
    );


    // DIÁLOGO DE CANCELACIÓN
    const dialogoCancelar = document.getElementById(
        "cancelarCitaDialog"
    );

    const cancelarDetalle = document.getElementById(
        "cancelarCitaDetalle"
    );

    const confirmarCancelar = document.getElementById(
        "confirmarCancelacion"
    );


    // ==========================================
    // SESIÓN DEL CLIENTE
    // ==========================================

    let sesion = null;

    try {

        sesion = JSON.parse(
            sessionStorage.getItem(
                "citafacilSesionDemo"
            )
        );

    } catch (error) {

        sesion = null;
    }

    if (!sesion || sesion.rol !== "cliente") {

        window.location.replace("../index.html");

        return;
    }

    let filtroActual = "todas";

    let idPendienteCancelar = null;


    // ==========================================
    // ALMACENAMIENTO LOCAL
    // ==========================================

    function obtenerCitas() {

        try {

            const datos = JSON.parse(
                localStorage.getItem(CLAVE_CITAS)
            );

            return Array.isArray(datos) ? datos : [];

        } catch (error) {

            return [];
        }
    }


    function guardarCitas(citas) {

        try {

            localStorage.setItem(
                CLAVE_CITAS,
                JSON.stringify(citas)
            );

            return true;

        } catch (error) {

            return false;
        }
    }


    function obtenerMisCitas() {

        return obtenerCitas().filter(function (cita) {

            return cita.correo === sesion.correo &&
                   cita.negocio === NEGOCIO;
        });
    }


    function encontrarMiCita(id) {

        return obtenerMisCitas().find(function (cita) {

            return String(cita.id) === String(id);

        }) || null;
    }


    // ==========================================
    // FECHAS Y HORAS
    // ==========================================

    function convertirFecha(fecha) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) {
            return null;
        }

        const [anio, mes, dia] =
            fecha.split("-").map(Number);

        const resultado = new Date(anio, mes - 1, dia);

        if (
            resultado.getFullYear() !== anio ||
            resultado.getMonth() !== mes - 1 ||
            resultado.getDate() !== dia
        ) {
            return null;
        }

        return resultado;
    }


    function fechaActual() {

        const hoy = new Date();

        return hoy.getFullYear() + "-" +
               String(hoy.getMonth() + 1).padStart(2, "0") + "-" +
               String(hoy.getDate()).padStart(2, "0");
    }


    function fechaValida(fecha) {

        return convertirFecha(fecha) !== null &&
               fecha >= fechaActual();
    }


    function diaAbierto(fecha) {

        const valor = convertirFecha(fecha);

        return valor !== null &&
               valor.getDay() !== 0;
    }


    function horaAMinutos(hora) {

        const [horas, minutos] =
            hora.split(":").map(Number);

        return horas * 60 + minutos;
    }


    function minutosAHora(total) {

        return String(
            Math.floor(total / 60)
        ).padStart(2, "0") + ":" +
            String(total % 60).padStart(2, "0");
    }


    function mostrarFecha(fecha) {

        return new Intl.DateTimeFormat("es-CR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }).format(convertirFecha(fecha));
    }


    function mostrarHora(hora) {

        const [horas, minutos] =
            hora.split(":").map(Number);

        const hora12 = horas % 12 || 12;

        const periodo = horas >= 12
            ? "p. m."
            : "a. m.";

        return hora12 + ":" +
               String(minutos).padStart(2, "0") +
               " " + periodo;
    }


    function inicioCita(cita) {

        return new Date(
            cita.fecha + "T" + cita.hora + ":00"
        );
    }


    function finCita(cita) {

        return new Date(
            inicioCita(cita).getTime() +
            Number(cita.duracion) * 60000
        );
    }


    // ==========================================
    // ESTADO DE LAS CITAS
    // ==========================================

    function estadoVisual(cita) {

        if (cita.estado === "cancelada") {
            return "cancelada";
        }

        if (
            cita.estado === "completada" ||
            finCita(cita).getTime() <= Date.now()
        ) {
            return "completada";
        }

        if (cita.estado === "pendiente") {
            return "pendiente";
        }

        return "confirmada";
    }


    function puedeModificar(cita) {

        if (
            estadoVisual(cita) === "cancelada" ||
            estadoVisual(cita) === "completada"
        ) {
            return false;
        }

        return inicioCita(cita).getTime() > Date.now();
    }


    // ==========================================
    // MENSAJES
    // ==========================================

    function mostrarMensaje(
        elemento,
        texto,
        tipo = "error"
    ) {

        elemento.textContent = texto;

        elemento.className = "form-message " + tipo;
    }


    function limpiarMensaje(elemento) {

        elemento.textContent = "";

        elemento.className = "form-message";
    }


    // ==========================================
    // DISPONIBILIDAD DE DEMOSTRACIÓN
    // ==========================================

    function horariosDisponibles(
        fecha,
        duracion,
        excluirId = null
    ) {

        if (!fechaValida(fecha) || !diaAbierto(fecha)) {
            return [];
        }

        const tiempo = Number(duracion);

        if (!Number.isFinite(tiempo) || tiempo <= 0) {
            return [];
        }

        const ahora = new Date();

        const esHoy =
            convertirFecha(fecha).toDateString() ===
            ahora.toDateString();

        const minutoActual =
            ahora.getHours() * 60 + ahora.getMinutes();

        const citas = obtenerCitas();

        const disponibles = [];


        for (
            let inicio = APERTURA;
            inicio + tiempo <= CIERRE;
            inicio += INTERVALO
        ) {

            const fin = inicio + tiempo;


            // No permitir horarios pasados.
            if (esHoy && inicio <= minutoActual) {
                continue;
            }


            // Evitar traslapes con descanso.
            if (
                inicio < DESCANSO_FIN &&
                fin > DESCANSO_INICIO
            ) {
                continue;
            }


            // Evitar traslapes con otras citas.
            const ocupado = citas.some(function (cita) {

                // No considerar la propia cita al modificar.
                if (
                    excluirId !== null &&
                    String(cita.id) === String(excluirId)
                ) {
                    return false;
                }

                if (
                    cita.negocio !== NEGOCIO ||
                    cita.fecha !== fecha ||
                    cita.estado === "cancelada"
                ) {
                    return false;
                }

                const otroInicio = horaAMinutos(cita.hora);

                const otroFin =
                    otroInicio + Number(cita.duracion);

                return Number.isFinite(otroFin) &&
                       inicio < otroFin &&
                       fin > otroInicio;
            });


            if (!ocupado) {

                disponibles.push(
                    minutosAHora(inicio)
                );
            }
        }

        return disponibles;
    }


    // ==========================================
    // FUNCIONES PARA LA TABLA
    // ==========================================

    function crearCelda(fila, texto) {

        const celda = document.createElement("td");

        celda.textContent = texto;

        fila.appendChild(celda);

        return celda;
    }


    function crearBoton(
        texto,
        accion,
        id,
        claseExtra = ""
    ) {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.textContent = texto;

        boton.className =
            "appointment-action-btn " + claseExtra;

        boton.dataset.accion = accion;

        boton.dataset.id = id;

        return boton;
    }


    // ==========================================
    // MOSTRAR CITAS
    // ==========================================

    function renderizarCitas() {

        tabla.replaceChildren();

        const citas = obtenerMisCitas().sort(
            function (a, b) {

                return inicioCita(b).getTime() -
                       inicioCita(a).getTime();
            }
        );


        const citasFiltradas = citas.filter(
            function (cita) {

                const estado = estadoVisual(cita);

                if (filtroActual === "proximas") {

                    return puedeModificar(cita);
                }

                if (filtroActual === "completadas") {

                    return estado === "completada";
                }

                if (filtroActual === "canceladas") {

                    return estado === "cancelada";
                }

                return true;
            }
        );


        sinCitas.hidden = citasFiltradas.length > 0;


        citasFiltradas.forEach(function (cita) {

            const fila = document.createElement("tr");


            // SERVICIO
            const celdaServicio = document.createElement("td");

            const nombre = document.createElement("strong");

            nombre.textContent = cita.servicio;

            const negocio = document.createElement("span");

            negocio.textContent = cita.negocio;

            celdaServicio.appendChild(nombre);
            celdaServicio.appendChild(negocio);

            fila.appendChild(celdaServicio);


            // FECHA
            crearCelda(
                fila,
                mostrarFecha(cita.fecha)
            );


            // HORA
            crearCelda(
                fila,
                mostrarHora(cita.hora)
            );


            // ESTADO
            const estado = estadoVisual(cita);

            const nombres = {
                confirmada: "Confirmada",
                pendiente: "Pendiente",
                completada: "Completada",
                cancelada: "Cancelada"
            };

            const clases = {
                confirmada: "status-confirmed",
                pendiente: "status-pending",
                completada: "status-completed",
                cancelada: "status-cancelled"
            };

            const celdaEstado = document.createElement("td");

            const etiqueta = document.createElement("span");

            etiqueta.className =
                "status " + clases[estado];

            etiqueta.textContent = nombres[estado];

            celdaEstado.appendChild(etiqueta);

            fila.appendChild(celdaEstado);


            // ACCIONES
            const celdaAcciones = document.createElement("td");


            if (puedeModificar(cita)) {

                const acciones = document.createElement("div");

                acciones.className = "appointment-actions";

                const modificar = crearBoton(
                    "Modificar",
                    "editar",
                    cita.id
                );

                const cancelar = crearBoton(
                    "Cancelar",
                    "cancelar",
                    cita.id,
                    "danger"
                );

                acciones.appendChild(modificar);
                acciones.appendChild(cancelar);

                celdaAcciones.appendChild(acciones);

            } else {

                const texto = document.createElement("span");

                texto.className = "appointment-no-action";

                texto.textContent = "Sin acciones";

                celdaAcciones.appendChild(texto);
            }


            fila.appendChild(celdaAcciones);

            tabla.appendChild(fila);
        });
    }


    // ==========================================
    // CARGAR HORARIOS AL MODIFICAR
    // ==========================================

    function cargarHorariosEdicion(
        horaPreferida = ""
    ) {

        editarHora.replaceChildren();

        const cita = encontrarMiCita(
            editarId.value
        );

        if (!cita) {
            return;
        }


        const disponibles = horariosDisponibles(
            editarFecha.value,
            cita.duracion,
            cita.id
        );


        const opcionInicial = document.createElement("option");

        opcionInicial.value = "";

        opcionInicial.textContent =
            disponibles.length > 0
                ? "Seleccioná un horario"
                : "No hay horarios disponibles";

        editarHora.appendChild(opcionInicial);


        disponibles.forEach(function (hora) {

            const opcion = document.createElement("option");

            opcion.value = hora;

            opcion.textContent = mostrarHora(hora);

            editarHora.appendChild(opcion);
        });


        if (disponibles.includes(horaPreferida)) {

            editarHora.value = horaPreferida;
        }
    }


    // ==========================================
    // ABRIR MODIFICACIÓN
    // ==========================================

    function abrirEdicion(id) {

        const cita = encontrarMiCita(id);

        if (!cita || !puedeModificar(cita)) {

            mostrarMensaje(
                mensajePrincipal,
                "Esta cita ya no puede modificarse."
            );

            renderizarCitas();

            return;
        }


        editarId.value = cita.id;

        editarServicio.value =
            cita.servicio +
            " (" + cita.duracion + " min)";

        editarFecha.min = fechaActual();

        editarFecha.value = cita.fecha;


        limpiarMensaje(mensajeEditar);

        cargarHorariosEdicion(cita.hora);


        dialogoEditar.showModal();
    }


    // ==========================================
    // CAMBIAR FECHA EN EDICIÓN
    // ==========================================

    editarFecha.addEventListener(
        "change",
        function () {

            limpiarMensaje(mensajeEditar);

            cargarHorariosEdicion();
        }
    );


    // ==========================================
    // GUARDAR MODIFICACIÓN
    // ==========================================

    formularioEditar.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            limpiarMensaje(mensajeEditar);


            const cita = encontrarMiCita(
                editarId.value
            );


            if (!cita || !puedeModificar(cita)) {

                mostrarMensaje(
                    mensajeEditar,
                    "Esta cita ya no puede modificarse."
                );

                return;
            }


            const nuevaFecha = editarFecha.value;

            const nuevaHora = editarHora.value;


            const disponibles = horariosDisponibles(
                nuevaFecha,
                cita.duracion,
                cita.id
            );


            if (
                !nuevaFecha ||
                !nuevaHora ||
                !disponibles.includes(nuevaHora)
            ) {

                mostrarMensaje(
                    mensajeEditar,
                    "El día u horario no está disponible. " +
                    "Seleccioná otro."
                );

                cargarHorariosEdicion(nuevaHora);

                return;
            }


            const citas = obtenerCitas();


            const indice = citas.findIndex(
                function (item) {

                    return String(item.id) === String(cita.id) &&
                           item.correo === sesion.correo &&
                           item.negocio === NEGOCIO;
                }
            );


            if (indice === -1) {
                return;
            }


            citas[indice].fecha = nuevaFecha;

            citas[indice].hora = nuevaHora;


            if (!guardarCitas(citas)) {

                mostrarMensaje(
                    mensajeEditar,
                    "No fue posible guardar los cambios."
                );

                return;
            }


            dialogoEditar.close();

            renderizarCitas();


            mostrarMensaje(
                mensajePrincipal,
                "Cita modificada correctamente " +
                "en modo demostración.",
                "success"
            );
        }
    );


    // ==========================================
    // CERRAR MODIFICACIÓN
    // ==========================================

    document.getElementById(
        "cerrarEditar"
    ).addEventListener(
        "click",
        function () {

            dialogoEditar.close();
        }
    );


    document.getElementById(
        "cancelarEditar"
    ).addEventListener(
        "click",
        function () {

            dialogoEditar.close();
        }
    );


    // ==========================================
    // ABRIR CANCELACIÓN
    // ==========================================

    function abrirCancelacion(id) {

        const cita = encontrarMiCita(id);


        if (!cita || !puedeModificar(cita)) {

            mostrarMensaje(
                mensajePrincipal,
                "Esta cita ya no puede cancelarse."
            );

            renderizarCitas();

            return;
        }


        idPendienteCancelar = cita.id;


        cancelarDetalle.textContent =
            cita.servicio + " · " +
            mostrarFecha(cita.fecha) + " · " +
            mostrarHora(cita.hora);


        dialogoCancelar.showModal();
    }


    // ==========================================
    // CONFIRMAR CANCELACIÓN
    // ==========================================

    confirmarCancelar.addEventListener(
        "click",
        function () {

            const cita = encontrarMiCita(
                idPendienteCancelar
            );


            if (!cita || !puedeModificar(cita)) {

                dialogoCancelar.close();

                mostrarMensaje(
                    mensajePrincipal,
                    "La cita ya no puede cancelarse."
                );

                return;
            }


            const citas = obtenerCitas();


            const indice = citas.findIndex(
                function (item) {

                    return String(item.id) === String(cita.id) &&
                           item.correo === sesion.correo &&
                           item.negocio === NEGOCIO;
                }
            );


            if (indice === -1) {
                return;
            }


            citas[indice].estado = "cancelada";


            if (!guardarCitas(citas)) {

                dialogoCancelar.close();

                mostrarMensaje(
                    mensajePrincipal,
                    "No fue posible cancelar la cita."
                );

                return;
            }


            idPendienteCancelar = null;

            dialogoCancelar.close();

            renderizarCitas();


            mostrarMensaje(
                mensajePrincipal,
                "Cita cancelada correctamente. " +
                "El horario quedó disponible.",
                "success"
            );
        }
    );


    // ==========================================
    // CERRAR CANCELACIÓN
    // ==========================================

    document.getElementById(
        "cerrarCancelar"
    ).addEventListener(
        "click",
        function () {

            dialogoCancelar.close();
        }
    );


    document.getElementById(
        "volverCancelar"
    ).addEventListener(
        "click",
        function () {

            dialogoCancelar.close();
        }
    );


    dialogoCancelar.addEventListener(
        "close",
        function () {

            idPendienteCancelar = null;
        }
    );


    // ==========================================
    // FILTROS DE CITAS
    // ==========================================

    filtros.forEach(function (boton) {

        boton.addEventListener(
            "click",
            function () {

                filtroActual = boton.dataset.filter;


                filtros.forEach(function (item) {

                    const activo = item === boton;

                    item.classList.toggle(
                        "active",
                        activo
                    );

                    item.setAttribute(
                        "aria-pressed",
                        String(activo)
                    );
                });


                limpiarMensaje(mensajePrincipal);

                renderizarCitas();
            }
        );
    });


    // ==========================================
    // BOTONES DE LA TABLA
    // ==========================================

    tabla.addEventListener("click", function (event) {

        const boton = event.target.closest(
            "button[data-accion]"
        );

        if (!boton) {
            return;
        }


        limpiarMensaje(mensajePrincipal);


        if (boton.dataset.accion === "editar") {

            abrirEdicion(boton.dataset.id);
        }


        if (boton.dataset.accion === "cancelar") {

            abrirCancelacion(boton.dataset.id);
        }
    });


    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    renderizarCitas();

});
