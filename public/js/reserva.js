
/*
 * CITAFÁCIL - RESERVAR CITA
 * Avance 2 - Frontend de demostración
 *
 * Permite:
 * - Consultar servicios activos.
 * - Elegir fecha y horario.
 * - Evitar traslapes con citas existentes.
 * - Guardar citas de demostración.
 *
 * No necesita horarios-compartidos.js.
 * La validación definitiva será con PHP y MySQL.
 */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // ==========================================
    // CONFIGURACIÓN
    // ==========================================

    const NEGOCIO = "Estudio Nube";

    const CLAVE_CITAS = "citafacilCitasDemo";
    const CLAVE_SERVICIOS = "citafacilServiciosDemo";

    // Horario fijo para el prototipo.
    const APERTURA = 9 * 60;
    const CIERRE = 17 * 60;
    const DESCANSO_INICIO = 12 * 60;
    const DESCANSO_FIN = 13 * 60;
    const INTERVALO = 30;


    // ==========================================
    // ELEMENTOS HTML
    // ==========================================

    const formulario = document.getElementById("reservaForm");

    if (!formulario) {
        return;
    }

    const opcionesServicios = document.querySelector(
        ".service-options"
    );

    const secciones = document.querySelectorAll(
        ".booking-step"
    );

    const indicadores = document.querySelectorAll(
        ".booking-progress-step"
    );

    const contador = document.getElementById("stepCounter");

    const fechaInput = document.getElementById("fechaReserva");

    const horarios = document.getElementById(
        "horariosDisponibles"
    );

    const mensaje = document.getElementById("reservaMessage");

    const botonAnterior = document.getElementById("btnAnterior");
    const botonSiguiente = document.getElementById("btnSiguiente");
    const botonConfirmar = document.getElementById("btnConfirmar");

    let pasoActual = 1;
    let reservaConfirmada = false;


    // ==========================================
    // DATOS INICIALES DE SERVICIOS
    // ==========================================

    const serviciosIniciales = [
        {
            id: "corte",
            nombre: "Corte de cabello",
            descripcion: "Corte y acabado personalizado.",
            duracion: 45,
            activo: true
        },
        {
            id: "peinado",
            nombre: "Corte y peinado",
            descripcion: "Corte, lavado y peinado.",
            duracion: 60,
            activo: true
        },
        {
            id: "tratamiento",
            nombre: "Tratamiento capilar",
            descripcion: "Cuidado y tratamiento del cabello.",
            duracion: 90,
            activo: true
        }
    ];


    // ==========================================
    // ALMACENAMIENTO DE DEMOSTRACIÓN
    // ==========================================

    function leerDatos(clave, datosIniciales = []) {

        try {
            const guardados = localStorage.getItem(clave);

            if (guardados === null) {
                return datosIniciales;
            }

            const datos = JSON.parse(guardados);

            return Array.isArray(datos) ? datos : [];

        } catch (error) {
            console.error(
                "Error al leer datos de demostración:",
                error
            );

            return [];
        }
    }


    function obtenerCatalogo() {

        return leerDatos(
            CLAVE_SERVICIOS,
            serviciosIniciales
        );
    }


    function obtenerCitas() {

        return leerDatos(CLAVE_CITAS);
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


    // ==========================================
    // CITAS INICIALES DE DEMOSTRACIÓN
    // ==========================================

    function inicializarCitas() {

        // No sobrescribir citas existentes.
        if (localStorage.getItem(CLAVE_CITAS) !== null) {
            return;
        }

        const citasIniciales = [
            {
                id: "demo-001",
                correo: "usuario@prueba.com",
                negocio: NEGOCIO,
                servicioId: "corte",
                servicio: "Corte de cabello",
                duracion: 45,
                fecha: "2026-11-14",
                hora: "10:00",
                estado: "confirmada"
            },
            {
                id: "demo-002",
                correo: "usuario@prueba.com",
                negocio: NEGOCIO,
                servicioId: "tratamiento",
                servicio: "Tratamiento capilar",
                duracion: 90,
                fecha: "2026-11-20",
                hora: "14:00",
                estado: "pendiente"
            }
        ];

        guardarCitas(citasIniciales);
    }


    // ==========================================
    // FUNCIONES DE FECHA Y HORA
    // ==========================================

    function fechaActual() {

        const hoy = new Date();

        const anio = hoy.getFullYear();

        const mes = String(
            hoy.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            hoy.getDate()
        ).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }


    function convertirFecha(fecha) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) {
            return null;
        }

        const [anio, mes, dia] = fecha.split("-").map(Number);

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


    function fechaValida(fecha) {

        const valor = convertirFecha(fecha);

        return valor !== null &&
               fecha >= fechaActual();
    }


    function diaAbierto(fecha) {

        const valor = convertirFecha(fecha);

        return valor !== null &&
               valor.getDay() !== 0;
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


    // ==========================================
    // MENSAJES
    // ==========================================

    function mostrarMensaje(texto, tipo = "error") {

        mensaje.textContent = texto;

        mensaje.className = "form-message " + tipo;
    }


    function limpiarMensaje() {

        mensaje.textContent = "";

        mensaje.className = "form-message";
    }


    // ==========================================
    // SERVICIOS ACTIVOS
    // ==========================================

    function servicioSeleccionado() {

        const radio = formulario.querySelector(
            'input[name="servicio"]:checked'
        );

        if (!radio) {
            return null;
        }

        return obtenerCatalogo().find(function (servicio) {

            return servicio.id === radio.value &&
                   servicio.activo === true;

        }) || null;
    }


    function mostrarServicios() {

        opcionesServicios.replaceChildren();

        const servicios = obtenerCatalogo().filter(
            function (servicio) {

                return servicio.activo === true &&
                       Number(servicio.duracion) > 0;
            }
        );

        if (servicios.length === 0) {

            const aviso = document.createElement("p");

            aviso.className = "time-empty";

            aviso.textContent =
                "Actualmente no hay servicios disponibles.";

            opcionesServicios.appendChild(aviso);

            return;
        }


        servicios.forEach(function (servicio) {

            const etiqueta = document.createElement("label");

            etiqueta.className = "service-option";

            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "servicio";
            radio.value = servicio.id;


            const contenido = document.createElement("span");

            contenido.className = "service-option-content";


            const nombre = document.createElement("strong");

            nombre.textContent = servicio.nombre;


            const descripcion = document.createElement("span");

            descripcion.className = "service-description";

            descripcion.textContent =
                servicio.descripcion || "";


            const duracion = document.createElement("span");

            duracion.className = "service-duration";

            duracion.textContent =
                servicio.duracion + " minutos";


            contenido.appendChild(nombre);
            contenido.appendChild(descripcion);
            contenido.appendChild(duracion);

            etiqueta.appendChild(radio);
            etiqueta.appendChild(contenido);

            opcionesServicios.appendChild(etiqueta);
        });
    }


    // ==========================================
    // HORARIOS DISPONIBLES
    // ==========================================

    function horarioSeleccionado() {

        const radio = horarios.querySelector(
            'input[name="horario"]:checked'
        );

        return radio ? radio.value : null;
    }


    function horariosDisponibles(fecha, duracion) {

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

        const minutosActuales =
            ahora.getHours() * 60 + ahora.getMinutes();

        const citas = obtenerCitas();

        const disponibles = [];


        for (
            let inicio = APERTURA;
            inicio + tiempo <= CIERRE;
            inicio += INTERVALO
        ) {

            const fin = inicio + tiempo;


            // Evitar horas pasadas del día actual.
            if (esHoy && inicio <= minutosActuales) {
                continue;
            }


            // Evitar traslapes con el descanso.
            if (
                inicio < DESCANSO_FIN &&
                fin > DESCANSO_INICIO
            ) {
                continue;
            }


            // Evitar traslapes con citas del negocio.
            const ocupado = citas.some(function (cita) {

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


    function generarHorarios() {

        horarios.replaceChildren();

        const servicio = servicioSeleccionado();

        if (!servicio || !fechaInput.value) {
            return;
        }

        const disponibles = horariosDisponibles(
            fechaInput.value,
            servicio.duracion
        );


        if (disponibles.length === 0) {

            const aviso = document.createElement("p");

            aviso.className = "time-empty";

            aviso.textContent =
                "No hay horarios disponibles para " +
                "ese servicio y fecha. Probá otra fecha " +
                "o consultá la lista de espera.";

            horarios.appendChild(aviso);

            return;
        }


        disponibles.forEach(function (hora) {

            const etiqueta = document.createElement("label");

            etiqueta.className = "time-option";


            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "horario";
            radio.value = hora;


            const texto = document.createElement("span");

            texto.textContent = mostrarHora(hora);


            etiqueta.appendChild(radio);
            etiqueta.appendChild(texto);

            horarios.appendChild(etiqueta);
        });
    }


    // ==========================================
    // NAVEGACIÓN ENTRE LOS CUATRO PASOS
    // ==========================================

    function mostrarPaso(numero) {

        pasoActual = numero;

        secciones.forEach(function (seccion) {

            seccion.hidden =
                Number(seccion.dataset.step) !== numero;
        });


        indicadores.forEach(function (indicador) {

            const paso = Number(
                indicador.dataset.stepIndicator
            );

            indicador.classList.toggle(
                "active",
                paso === numero
            );

            indicador.classList.toggle(
                "completed",
                paso < numero
            );
        });


        contador.textContent =
            "Paso " + numero + " de 4";


        botonAnterior.disabled =
            numero === 1 || reservaConfirmada;

        botonSiguiente.hidden = numero === 4;

        botonConfirmar.hidden = numero !== 4;

        limpiarMensaje();
    }


    // ==========================================
    // VALIDAR EL PASO ACTUAL
    // ==========================================

    function validarPaso() {

        if (pasoActual === 1) {

            if (!servicioSeleccionado()) {

                mostrarMensaje(
                    "Seleccioná un servicio para continuar."
                );

                return false;
            }
        }


        if (pasoActual === 2) {

            if (!fechaValida(fechaInput.value)) {

                mostrarMensaje(
                    "Seleccioná una fecha válida, " +
                    "igual o posterior a hoy."
                );

                return false;
            }


            if (!diaAbierto(fechaInput.value)) {

                mostrarMensaje(
                    "Estudio Nube no atiende los domingos."
                );

                return false;
            }
        }


        if (pasoActual === 3) {

            if (!horarioSeleccionado()) {

                mostrarMensaje(
                    "Seleccioná un horario disponible."
                );

                return false;
            }
        }

        return true;
    }


    // ==========================================
    // MOSTRAR RESUMEN
    // ==========================================

    function actualizarResumen() {

        const servicio = servicioSeleccionado();

        const hora = horarioSeleccionado();

        if (!servicio || !hora) {
            return false;
        }


        document.getElementById(
            "resumenServicio"
        ).textContent = servicio.nombre;


        document.getElementById(
            "resumenDuracion"
        ).textContent =
            servicio.duracion + " minutos";


        document.getElementById(
            "resumenFecha"
        ).textContent =
            mostrarFecha(fechaInput.value);


        document.getElementById(
            "resumenHorario"
        ).textContent =
            mostrarHora(hora);

        return true;
    }


    // ==========================================
    // BOTÓN SIGUIENTE
    // ==========================================

    botonSiguiente.addEventListener(
        "click",
        function () {

            if (reservaConfirmada || !validarPaso()) {
                return;
            }

            if (pasoActual === 2) {
                generarHorarios();
            }

            if (pasoActual === 3) {

                const servicio = servicioSeleccionado();
                const hora = horarioSeleccionado();

                if (
                    !servicio ||
                    !horariosDisponibles(
                        fechaInput.value,
                        servicio.duracion
                    ).includes(hora)
                ) {
                    mostrarMensaje(
                        "Ese horario ya no está disponible."
                    );

                    generarHorarios();
                    return;
                }

                actualizarResumen();
            }

            if (pasoActual < 4) {
                mostrarPaso(pasoActual + 1);
            }
        }
    );


    // ==========================================
    // BOTÓN ANTERIOR
    // ==========================================

    botonAnterior.addEventListener(
        "click",
        function () {

            if (!reservaConfirmada && pasoActual > 1) {

                mostrarPaso(pasoActual - 1);
            }
        }
    );


    // ==========================================
    // CONFIRMAR LA RESERVACIÓN
    // ==========================================

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();

        if (reservaConfirmada || pasoActual !== 4) {
            return;
        }

        const servicio = servicioSeleccionado();

        const fecha = fechaInput.value;

        const hora = horarioSeleccionado();


        if (!servicio || !fecha || !hora) {

            mostrarMensaje(
                "Revisá los datos de la reservación."
            );

            return;
        }


        // Verificar disponibilidad nuevamente.
        if (
            !horariosDisponibles(
                fecha,
                servicio.duracion
            ).includes(hora)
        ) {

            mostrarMensaje(
                "El horario ya no está disponible. " +
                "Regresá y elegí otro."
            );

            return;
        }


        // Obtener cliente autenticado.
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


        const nuevaCita = {

            id: "cita-" + Date.now(),

            correo: sesion.correo,

            negocio: NEGOCIO,

            servicioId: servicio.id,

            servicio: servicio.nombre,

            duracion: Number(servicio.duracion),

            fecha: fecha,

            hora: hora,

            estado: "confirmada"
        };


        const citas = obtenerCitas();

        citas.push(nuevaCita);


        if (!guardarCitas(citas)) {

            mostrarMensaje(
                "No fue posible guardar la reservación."
            );

            return;
        }


        reservaConfirmada = true;


        mostrarMensaje(
            "Cita registrada correctamente " +
            "en modo demostración.",
            "success"
        );


        botonAnterior.disabled = true;

        botonConfirmar.disabled = true;

        botonConfirmar.textContent = "Cita registrada";
    });


    // ==========================================
    // EVENTOS ADICIONALES
    // ==========================================

    fechaInput.addEventListener(
        "change",
        function () {

            horarios.replaceChildren();

            limpiarMensaje();
        }
    );


    opcionesServicios.addEventListener(
        "change",
        function () {

            horarios.replaceChildren();

            limpiarMensaje();
        }
    );


    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    inicializarCitas();

    mostrarServicios();

    fechaInput.min = fechaActual();

    mostrarPaso(1);

});
