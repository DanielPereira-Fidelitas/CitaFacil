
/*
 * CitaFácil - Configuración de horarios
 * Requisito RF-05.
 *
 * Datos de demostración en localStorage.
 * PHP y MySQL reemplazarán esta implementación.
 */

// ==========================================
// VALIDAR PERFIL ADMINISTRATIVO
// ==========================================

let sesionHorariosAdmin = null;

try {
    sesionHorariosAdmin = JSON.parse(
        sessionStorage.getItem("citafacilSesionDemo")
    );
} catch (error) {
    sesionHorariosAdmin = null;
}

if (
    !sesionHorariosAdmin ||
    sesionHorariosAdmin.rol !== "administrador"
) {

    window.location.replace("../index.html");

} else {

    document.addEventListener("DOMContentLoaded", function () {

        const CLAVE_HORARIOS = "citafacilHorariosDemo";

        const dias = [
            { numero: 1, nombre: "Lunes" },
            { numero: 2, nombre: "Martes" },
            { numero: 3, nombre: "Miércoles" },
            { numero: 4, nombre: "Jueves" },
            { numero: 5, nombre: "Viernes" },
            { numero: 6, nombre: "Sábado" },
            { numero: 0, nombre: "Domingo" }
        ];

        const formulario = document.getElementById(
            "horariosForm"
        );

        const contenedor = document.getElementById(
            "horariosDias"
        );

        const mensaje = document.getElementById(
            "horariosMessage"
        );

        const botonDescartar = document.getElementById(
            "descartarHorarios"
        );


        // ======================================
        // PERFIL DEL ADMINISTRADOR
        // ======================================

        const nombreAdmin =
            sesionHorariosAdmin.nombre || "Administrador";

        const iniciales = nombreAdmin
            .split(" ")
            .filter(function (palabra) {
                return palabra.length > 0;
            })
            .slice(0, 2)
            .map(function (palabra) {
                return palabra.charAt(0);
            })
            .join("")
            .toUpperCase();

        document.getElementById(
            "sidebarNombre"
        ).textContent = nombreAdmin;

        document.getElementById(
            "topbarNombre"
        ).textContent = nombreAdmin;

        document.getElementById(
            "sidebarAvatar"
        ).textContent = iniciales;

        document.getElementById(
            "topbarAvatar"
        ).textContent = iniciales;


        // ======================================
        // HORARIOS INICIALES
        // ======================================

        function horariosIniciales() {

            return dias.map(function (dia) {

                return {
                    dia: dia.numero,
                    activo: dia.numero !== 0,
                    apertura: "09:00",
                    cierre: "17:00",
                    descansoInicio: "12:00",
                    descansoFin: "13:00"
                };

            });
        }


        // ======================================
        // LEER Y GUARDAR CONFIGURACIÓN
        // ======================================

        function leerHorarios() {

            try {

                const guardados = localStorage.getItem(
                    CLAVE_HORARIOS
                );

                if (guardados === null) {

                    const iniciales = horariosIniciales();

                    localStorage.setItem(
                        CLAVE_HORARIOS,
                        JSON.stringify(iniciales)
                    );

                    return iniciales;
                }

                const datos = JSON.parse(guardados);

                if (!Array.isArray(datos)) {
                    return horariosIniciales();
                }

                const iniciales = horariosIniciales();

                // Preservar los siete días, incluso si
                // algún registro falta en el almacenamiento.
                return iniciales.map(function (base) {

                    const guardado = datos.find(
                        function (item) {
                            return item.dia === base.dia;
                        }
                    );

                    if (!guardado) {
                        return base;
                    }

                    return {
                        dia: base.dia,
                        activo: guardado.activo === true,
                        apertura: guardado.apertura ?? base.apertura,
                        cierre: guardado.cierre ?? base.cierre,
                        descansoInicio:
                            guardado.descansoInicio ?? "",
                        descansoFin:
                            guardado.descansoFin ?? ""
                    };
                });

            } catch (error) {
                return horariosIniciales();
            }
        }


        function guardarConfiguracion(horarios) {

            try {

                localStorage.setItem(
                    CLAVE_HORARIOS,
                    JSON.stringify(horarios)
                );

                return true;

            } catch (error) {
                return false;
            }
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

                const horario = horarios.find(
                    function (item) {
                        return item.dia === numeroDia;
                    }
                );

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
        // VALIDAR HORARIOS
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


        function validarHorarios(horarios) {

            const abiertos = horarios.filter(
                function (horario) {
                    return horario.activo;
                }
            );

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
                    return "Utilizá intervalos de 30 minutos " +
                           "en " + dia + ".";
                }

                if (apertura >= cierre) {
                    return "La hora de cierre debe ser " +
                           "posterior a la apertura en " +
                           dia + ".";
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
                    return "Completá ambas horas de descanso " +
                           "en " + dia + " o dejalas vacías.";
                }

                if (tieneInicio && tieneFin) {

                    const inicio = horaAMinutos(
                        horario.descansoInicio
                    );

                    const fin = horaAMinutos(
                        horario.descansoFin
                    );

                    if (inicio === null || fin === null) {
                        return "Revisá el descanso de " +
                               dia + ".";
                    }

                    if (
                        inicio % 30 !== 0 ||
                        fin % 30 !== 0
                    ) {
                        return "El descanso de " + dia +
                               " debe usar intervalos " +
                               "de 30 minutos.";
                    }

                    if (
                        inicio < apertura ||
                        fin > cierre ||
                        inicio >= fin
                    ) {
                        return "El descanso de " + dia +
                               " debe estar dentro del " +
                               "horario de atención.";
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
            function (event) {

                event.preventDefault();
                limpiarMensaje();

                const horarios = obtenerValores();

                const error = validarHorarios(horarios);

                if (error) {
                    mostrarMensaje(error);
                    return;
                }

                if (!guardarConfiguracion(horarios)) {
                    mostrarMensaje(
                        "No fue posible guardar los horarios."
                    );
                    return;
                }

                actualizarContadores();

                mostrarMensaje(
                    "Horarios actualizados correctamente " +
                    "en modo demostración.",
                    "success"
                );
            }
        );


        // ======================================
        // DESCARTAR CAMBIOS
        // ======================================

        botonDescartar.addEventListener(
            "click",
            function () {

                mostrarHorarios(leerHorarios());

                mostrarMensaje(
                    "Se restauró la última configuración guardada.",
                    "success"
                );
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

                if (
                    event.target.dataset.campo === "activo"
                ) {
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
        // CERRAR SESIÓN
        // ======================================

        document.getElementById(
            "logoutButton"
        ).addEventListener("click", function () {

            sessionStorage.removeItem(
                "citafacilSesionDemo"
            );

            window.location.replace("../index.html");
        });


        // ======================================
        // INICIALIZACIÓN
        // ======================================

        crearFilas();

        mostrarHorarios(leerHorarios());

        document.getElementById(
            "adminApp"
        ).hidden = false;

    });

}
