document.addEventListener("DOMContentLoaded", function () {

    const dias = [
        { numero: 1, nombre: "Lunes" },
        { numero: 2, nombre: "Martes" },
        { numero: 3, nombre: "Miércoles" },
        { numero: 4, nombre: "Jueves" },
        { numero: 5, nombre: "Viernes" },
        { numero: 6, nombre: "Sábado" },
        { numero: 0, nombre: "Domingo" }
    ];

    const formulario = document.getElementById("horariosForm");
    const contenedor = document.getElementById("horariosDias");
    const mensaje = document.getElementById("horariosMessage");
    const botonDescartar = document.getElementById("descartarHorarios");
    const botonGuardar = document.getElementById("guardarHorarios");


    // ======================================
    // CONSULTAR HORARIOS
    // ======================================

    async function cargarHorarios() {

        try {

            const respuesta = await fetch(
                BASE_URL + "/horario/listar"
            );

            if (!respuesta.ok) {
                throw new Error("Error al consultar los horarios.");
            }

            const datos = await respuesta.json();

            if (!Array.isArray(datos) || datos.length !== 7) {
                throw new Error("Configuración de horarios incompleta.");
            }

            const horarios = datos.map(function (horario) {

                return {
                    dia: Number(horario.dia_semana) === 7
                        ? 0
                        : Number(horario.dia_semana),

                    activo: Number(horario.activo) === 1,

                    apertura: horario.hora_apertura.substring(0, 5),

                    cierre: horario.hora_cierre.substring(0, 5),

                    descansoInicio: horario.descanso_inicio
                        ? horario.descanso_inicio.substring(0, 5)
                        : "",

                    descansoFin: horario.descanso_fin
                        ? horario.descanso_fin.substring(0, 5)
                        : ""
                };

            });

            mostrarHorarios(horarios);

            botonGuardar.disabled = false;

            return true;

        } catch (error) {

            console.error(error);

            botonGuardar.disabled = true;

            mostrarMensaje(
                "No fue posible consultar los horarios."
            );

            return false;
        }
    }


    // ======================================
    // GUARDAR CONFIGURACIÓN EN MYSQL
    // ======================================

    async function guardarConfiguracion(horarios) {

        const datos = horarios.map(function (horario) {

            return {
                dia_semana: horario.dia === 0
                    ? 7
                    : horario.dia,

                activo: horario.activo ? 1 : 0,

                hora_apertura: horario.apertura,

                hora_cierre: horario.cierre,

                descanso_inicio: horario.descansoInicio,

                descanso_fin: horario.descansoFin
            };

        });

        const respuesta = await fetch(
            BASE_URL + "/horario/guardar",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(datos)
            }
        );

        if (!respuesta.ok) {
            throw new Error("Error al guardar los horarios.");
        }

        return await respuesta.json();
    }


    // ======================================
    // MENSAJES
    // ======================================

    function mostrarMensaje(texto, tipo = "error") {

        mensaje.textContent = texto;

        mensaje.className =
            "form-message schedule-message " + tipo;
    }


    function limpiarMensaje() {

        mensaje.textContent = "";

        mensaje.className =
            "form-message schedule-message";
    }


    // ======================================
    // CREAR FILAS DE LOS SIETE DÍAS
    // ======================================

    function crearFilas() {

        contenedor.replaceChildren();

        dias.forEach(function (dia) {

            const fila = document.createElement("div");

            fila.className = "schedule-day";
            fila.dataset.dia = String(dia.numero);


            // INTERRUPTOR DEL DÍA

            const etiquetaDia = document.createElement("label");

            etiquetaDia.className = "schedule-day-toggle";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.dataset.campo = "activo";

            const nombre = document.createElement("span");

            nombre.textContent = dia.nombre;

            etiquetaDia.appendChild(checkbox);
            etiquetaDia.appendChild(nombre);

            fila.appendChild(etiquetaDia);


            // CAMPOS DE HORAS

            const campos = [
                ["apertura", "Apertura"],
                ["cierre", "Cierre"],
                ["descansoInicio", "Inicio descanso"],
                ["descansoFin", "Fin descanso"]
            ];

            campos.forEach(function (campo) {

                const etiqueta = document.createElement("label");

                etiqueta.className = "schedule-time-field";

                const texto = document.createElement("span");

                texto.textContent = campo[1];

                const input = document.createElement("input");

                input.type = "time";
                input.step = "1800";
                input.dataset.campo = campo[0];

                etiqueta.appendChild(texto);
                etiqueta.appendChild(input);

                fila.appendChild(etiqueta);
            });

            contenedor.appendChild(fila);
        });
    }


    // ======================================
    // CONTROLAR CAMPOS HABILITADOS
    // ======================================

    function actualizarEstadoFila(fila) {

        const activo = fila.querySelector(
            '[data-campo="activo"]'
        ).checked;

        fila.classList.toggle(
            "schedule-day-closed",
            !activo
        );

        fila.querySelectorAll(
            'input[type="time"]'
        ).forEach(function (input) {

            input.disabled = !activo;

        });
    }


    // ======================================
    // ACTUALIZAR CONTADORES
    // ======================================

    function actualizarContadores() {

        const abiertos = contenedor.querySelectorAll(
            '[data-campo="activo"]:checked'
        ).length;

        document.getElementById(
            "totalDiasAbiertos"
        ).textContent = abiertos;

        document.getElementById(
            "totalDiasCerrados"
        ).textContent = 7 - abiertos;
    }


    // ======================================
    // MOSTRAR CONFIGURACIÓN GUARDADA
    // ======================================

    function mostrarHorarios(horarios) {

        contenedor.querySelectorAll(
            ".schedule-day"
        ).forEach(function (fila) {

            const numeroDia = Number(fila.dataset.dia);

            const horario = horarios.find(function (item) {

                return item.dia === numeroDia;

            });

            if (!horario) {
                return;
            }

            fila.querySelector(
                '[data-campo="activo"]'
            ).checked = horario.activo;

            fila.querySelector(
                '[data-campo="apertura"]'
            ).value = horario.apertura;

            fila.querySelector(
                '[data-campo="cierre"]'
            ).value = horario.cierre;

            fila.querySelector(
                '[data-campo="descansoInicio"]'
            ).value = horario.descansoInicio;

            fila.querySelector(
                '[data-campo="descansoFin"]'
            ).value = horario.descansoFin;

            actualizarEstadoFila(fila);

        });

        actualizarContadores();
    }


    // ======================================
    // LEER LOS VALORES DEL FORMULARIO
    // ======================================

    function obtenerValores() {

        return Array.from(
            contenedor.querySelectorAll(".schedule-day")
        ).map(function (fila) {

            function valor(campo) {

                return fila.querySelector(
                    '[data-campo="' + campo + '"]'
                ).value;
            }

            return {

                dia: Number(fila.dataset.dia),

                activo: fila.querySelector(
                    '[data-campo="activo"]'
                ).checked,

                apertura: valor("apertura"),

                cierre: valor("cierre"),

                descansoInicio: valor("descansoInicio"),

                descansoFin: valor("descansoFin")
            };

        });
    }


    // ======================================
    // CONVERTIR HORAS A MINUTOS
    // ======================================

    function horaAMinutos(hora) {

        if (!/^\d{2}:\d{2}$/.test(hora)) {
            return null;
        }

        const partes = hora.split(":").map(Number);

        if (
            partes[0] > 23 ||
            partes[1] > 59
        ) {
            return null;
        }

        return partes[0] * 60 + partes[1];
    }


    // ======================================
    // VALIDAR HORARIOS
    // ======================================

    function validarHorarios(horarios) {

        const abiertos = horarios.filter(function (horario) {

            return horario.activo;

        });

        if (abiertos.length === 0) {

            return "Habilitá al menos un día de atención.";
        }

        for (const horario of abiertos) {

            const dia = dias.find(function (item) {

                return item.numero === horario.dia;

            }).nombre;

            const apertura = horaAMinutos(
                horario.apertura
            );

            const cierre = horaAMinutos(
                horario.cierre
            );

            if (
                apertura === null ||
                cierre === null
            ) {

                return "Completá la apertura y el cierre de " +
                    dia + ".";
            }

            if (
                apertura % 30 !== 0 ||
                cierre % 30 !== 0
            ) {

                return "Utilizá intervalos de 30 minutos en " +
                    dia + ".";
            }

            if (apertura >= cierre) {

                return "La hora de cierre debe ser posterior " +
                    "a la apertura en " + dia + ".";
            }

            if (cierre - apertura < 30) {

                return "El horario de " + dia +
                    " debe permitir al menos 30 minutos.";
            }

            const tieneInicio =
                horario.descansoInicio !== "";

            const tieneFin =
                horario.descansoFin !== "";

            if (tieneInicio !== tieneFin) {

                return "Completá ambas horas de descanso en " +
                    dia + " o dejalas vacías.";
            }

            if (tieneInicio && tieneFin) {

                const inicio = horaAMinutos(
                    horario.descansoInicio
                );

                const fin = horaAMinutos(
                    horario.descansoFin
                );

                if (inicio === null || fin === null) {

                    return "Revisá el descanso de " + dia + ".";
                }

                if (
                    inicio % 30 !== 0 ||
                    fin % 30 !== 0
                ) {

                    return "El descanso de " + dia +
                        " debe usar intervalos de 30 minutos.";
                }

                if (
                    inicio < apertura ||
                    fin > cierre ||
                    inicio >= fin
                ) {

                    return "El descanso de " + dia +
                        " debe estar dentro del horario de atención.";
                }

                if (inicio === apertura && fin === cierre) {

                    return "El descanso de " + dia +
                        " no puede ocupar todo el horario de atención.";
                }
            }
        }

        return null;
    }


    // ======================================
    // GUARDAR CAMBIOS
    // ======================================

    formulario.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            limpiarMensaje();

            const horarios = obtenerValores();

            const error = validarHorarios(horarios);

            if (error) {

                mostrarMensaje(error);

                return;
            }

            botonGuardar.disabled = true;
            botonDescartar.disabled = true;

            try {

                const resultado = await guardarConfiguracion(
                    horarios
                );

                if (resultado.success) {

                    const actualizado = await cargarHorarios();

                    if (actualizado) {

                        mostrarMensaje(
                            resultado.message,
                            "success"
                        );
                    }

                } else {

                    mostrarMensaje(resultado.message);

                    botonGuardar.disabled = false;
                }

            } catch (error) {

                console.error(error);

                mostrarMensaje(
                    "No fue posible guardar los horarios."
                );

                botonGuardar.disabled = false;

            } finally {

                botonDescartar.disabled = false;
            }
        }
    );


    // ======================================
    // DESCARTAR CAMBIOS
    // ======================================

    botonDescartar.addEventListener(
        "click",
        async function () {

            limpiarMensaje();

            botonGuardar.disabled = true;
            botonDescartar.disabled = true;

            const resultado = await cargarHorarios();

            if (resultado) {

                mostrarMensaje(
                    "Se restauró la última configuración guardada.",
                    "success"
                );
            }

            botonDescartar.disabled = false;
        }
    );


    // ======================================
    // EVENTOS DE LOS CAMPOS
    // ======================================

    contenedor.addEventListener(
        "change",
        function (event) {

            const fila = event.target.closest(
                ".schedule-day"
            );

            if (!fila) {
                return;
            }

            if (event.target.dataset.campo === "activo") {

                actualizarEstadoFila(fila);

                actualizarContadores();
            }

            limpiarMensaje();
        }
    );


    contenedor.addEventListener(
        "input",
        limpiarMensaje
    );


    // ======================================
    // INICIALIZACIÓN
    // ======================================

    crearFilas();

    botonGuardar.disabled = true;
    botonDescartar.disabled = true;

    cargarHorarios().finally(function () {

        botonDescartar.disabled = false;

    });

});
