document.addEventListener("DOMContentLoaded", function () {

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

    let servicios = [];

    let reservaConfirmada = false;

    let registrandoReserva = false;


    // ==========================================
    // CONSULTAR SERVICIOS DESDE MYSQL
    // ==========================================

    async function cargarServicios() {

        botonSiguiente.disabled = true;

        try {

            const respuesta = await fetch(
                BASE_URL + "/reserva/servicios"
            );

            if (!respuesta.ok) {
                throw new Error("Error al consultar servicios.");
            }

            const datos = await respuesta.json();

            servicios = datos.map(function (servicio) {

                return {
                    id: String(servicio.id),
                    nombre: servicio.nombre,
                    descripcion: servicio.descripcion,
                    duracion: Number(servicio.duracion),
                    activo: Number(servicio.activo) === 1
                };

            });

            mostrarServicios();

            botonSiguiente.disabled = false;

        } catch (error) {

            console.error(error);

            mostrarMensaje(
                "No fue posible consultar los servicios."
            );
        }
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
    // SERVICIO SELECCIONADO
    // ==========================================

    function servicioSeleccionado() {

        const radio = formulario.querySelector(
            'input[name="servicio"]:checked'
        );

        if (!radio) {
            return null;
        }

        return servicios.find(function (servicio) {

            return servicio.id === radio.value &&
                servicio.activo === true;

        }) || null;
    }


    // ==========================================
    // MOSTRAR SERVICIOS ACTIVOS
    // ==========================================

    function mostrarServicios() {

        opcionesServicios.replaceChildren();

        const activos = servicios.filter(
            function (servicio) {

                return servicio.activo === true &&
                    servicio.duracion > 0;
            }
        );

        if (activos.length === 0) {

            const aviso = document.createElement("p");

            aviso.className = "time-empty";

            aviso.textContent =
                "Actualmente no hay servicios disponibles.";

            opcionesServicios.appendChild(aviso);

            return;
        }

        activos.forEach(function (servicio) {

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
    // HORARIO SELECCIONADO
    // ==========================================

    function horarioSeleccionado() {

        const radio = horarios.querySelector(
            'input[name="horario"]:checked'
        );

        return radio ? radio.value : null;
    }


    // ==========================================
    // CONSULTAR DISPONIBILIDAD DESDE PHP
    // ==========================================

    async function consultarDisponibilidad(servicioId, fecha) {

        const parametros = new URLSearchParams();

        parametros.append("servicio_id", servicioId);
        parametros.append("fecha", fecha);

        const respuesta = await fetch(
            BASE_URL +
            "/reserva/disponibilidad?" +
            parametros.toString()
        );

        if (!respuesta.ok) {

            throw new Error(
                "Error al consultar disponibilidad."
            );
        }

        return await respuesta.json();
    }


    // ==========================================
    // GENERAR HORARIOS DISPONIBLES
    // ==========================================

    async function generarHorarios() {

        horarios.replaceChildren();

        const servicio = servicioSeleccionado();

        if (!servicio || !fechaInput.value) {
            return;
        }

        botonSiguiente.disabled = true;
        botonAnterior.disabled = true;

        const aviso = document.createElement("p");

        aviso.className = "time-empty";

        aviso.textContent = "Consultando horarios disponibles...";

        horarios.appendChild(aviso);

        try {

            const resultado = await consultarDisponibilidad(
                servicio.id,
                fechaInput.value
            );

            horarios.replaceChildren();

            if (!resultado.success) {

                mostrarMensaje(resultado.message);

                return;
            }

            const disponibles = resultado.horarios;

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

        } catch (error) {

            console.error(error);

            horarios.replaceChildren();

            mostrarMensaje(
                "No fue posible consultar los horarios disponibles."
            );

        } finally {

            botonSiguiente.disabled = false;
            botonAnterior.disabled = false;
        }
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
    // MOSTRAR RESUMEN DE LA RESERVA
    // ==========================================

    function mostrarResumen() {

        const servicio = servicioSeleccionado();

        const fecha = fechaInput.value;

        const hora = horarioSeleccionado();

        if (!servicio || !fecha || !hora) {
            return;
        }

        const horaFin = minutosAHora(
            horaAMinutos(hora) + servicio.duracion
        );

        document.getElementById(
            "resumenServicio"
        ).textContent = servicio.nombre;

        document.getElementById(
            "resumenDuracion"
        ).textContent = servicio.duracion + " minutos";

        document.getElementById(
            "resumenFecha"
        ).textContent = mostrarFecha(fecha);

        document.getElementById(
            "resumenHorario"
        ).textContent =
            mostrarHora(hora) + " - " + mostrarHora(horaFin);
    }


    // ==========================================
    // BOTÓN SIGUIENTE
    // ==========================================

    botonSiguiente.addEventListener(
        "click",
        async function () {

            limpiarMensaje();

            if (!validarPaso()) {
                return;
            }

            if (pasoActual === 2) {

                mostrarPaso(3);

                await generarHorarios();

                return;
            }

            if (pasoActual === 3) {

                mostrarResumen();

                mostrarPaso(4);

                return;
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

            if (pasoActual > 1 &&
                !reservaConfirmada &&
                !registrandoReserva) {

                mostrarPaso(pasoActual - 1);
            }
        }
    );


    // ==========================================
    // REGISTRAR CITA EN MYSQL
    // ==========================================

    formulario.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (pasoActual !== 4 ||
                reservaConfirmada ||
                registrandoReserva) {

                return;
            }

            limpiarMensaje();

            const servicio = servicioSeleccionado();

            const fecha = fechaInput.value;

            const hora = horarioSeleccionado();

            // Validar los datos de la reserva

            if (!servicio || !fechaValida(fecha) || !hora) {

                mostrarMensaje(
                    "Los datos de la reserva no son válidos."
                );

                return;
            }

            // Preparar los datos para PHP

            const datos = new FormData();

            datos.append("servicio_id", servicio.id);
            datos.append("fecha", fecha);
            datos.append("hora", hora);

            // Evitar múltiples solicitudes

            registrandoReserva = true;

            botonConfirmar.disabled = true;
            botonAnterior.disabled = true;

            botonConfirmar.textContent = "Reservando...";

            try {

                const respuesta = await fetch(
                    BASE_URL + "/reserva/guardar",
                    {
                        method: "POST",
                        body: datos
                    }
                );

                if (!respuesta.ok) {

                    throw new Error(
                        "Error al registrar la cita."
                    );
                }

                const resultado = await respuesta.json();

                if (resultado.success) {

                    reservaConfirmada = true;

                    mostrarMensaje(
                        resultado.message,
                        "success"
                    );

                    botonConfirmar.textContent =
                        "Cita reservada";

                    indicadores.forEach(function (indicador) {

                        indicador.classList.remove("active");

                        indicador.classList.add("completed");
                    });

                } else {

                    // Regresar a la selección de horarios

                    mostrarPaso(3);

                    await generarHorarios();

                    mostrarMensaje(resultado.message);
                }

            } catch (error) {

                console.error(error);

                mostrarMensaje(
                    "No fue posible confirmar el resultado de la reserva. " +
                    "Consultá tus citas antes de volver a intentarlo."
                );

            } finally {

                registrandoReserva = false;

                if (!reservaConfirmada) {

                    botonConfirmar.disabled = false;

                    botonAnterior.disabled = false;

                    botonConfirmar.textContent =
                        "Confirmar cita";
                }
            }
        }
    );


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

    fechaInput.min = fechaActual();

    mostrarPaso(1);

    cargarServicios();

});
