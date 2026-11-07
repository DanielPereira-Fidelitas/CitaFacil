
/*
 * CitaFácil - Dashboard administrativo
 *
 * Simulación del frontend para el Avance 2.
 * La seguridad y las consultas reales
 * se implementarán con PHP y MySQL.
 */

// ==========================================
// VALIDAR ACCESO ADMINISTRATIVO
// ==========================================

let sesionAdmin = null;

try {
    const datos = sessionStorage.getItem(
        "citafacilSesionDemo"
    );

    if (datos) {
        sesionAdmin = JSON.parse(datos);
    }

} catch (error) {
    sesionAdmin = null;
}

if (!sesionAdmin || sesionAdmin.rol !== "administrador") {

    window.location.replace("../index.html");

} else {

    document.addEventListener("DOMContentLoaded", function () {

        const NEGOCIO = "Estudio Nube";

        const CLAVE_CITAS = "citafacilCitasDemo";
        const CLAVE_ESPERA = "citafacilEsperaDemo";


        // ======================================
        // DATOS DEL ADMINISTRADOR
        // ======================================

        const nombre = sesionAdmin.nombre || "Administrador";

        const iniciales = nombre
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

        document.getElementById("sidebarNombre").textContent =
            nombre;

        document.getElementById("topbarNombre").textContent =
            nombre;

        document.getElementById("sidebarAvatar").textContent =
            iniciales;

        document.getElementById("topbarAvatar").textContent =
            iniciales;


        // ======================================
        // RECUPERAR DATOS DE DEMOSTRACIÓN
        // ======================================

        function leerDatos(clave) {

            try {
                const datos = JSON.parse(
                    localStorage.getItem(clave)
                );

                return Array.isArray(datos) ? datos : [];

            } catch (error) {
                return [];
            }
        }

        const citas = leerDatos(CLAVE_CITAS)
            .filter(function (cita) {
                return cita.negocio === NEGOCIO;
            });

        const solicitudes = leerDatos(CLAVE_ESPERA)
            .filter(function (solicitud) {
                return solicitud.negocio === NEGOCIO;
            });


        // ======================================
        // FUNCIONES PARA FECHAS
        // ======================================

        function inicioCita(cita) {
            return new Date(
                cita.fecha + "T" + cita.hora + ":00"
            );
        }

        function esProxima(cita) {

            return cita.estado !== "cancelada" &&
                   cita.estado !== "completada" &&
                   inicioCita(cita).getTime() > Date.now();
        }

        function mostrarFecha(fecha) {

            const partes = fecha.split("-").map(Number);

            const fechaLocal = new Date(
                partes[0],
                partes[1] - 1,
                partes[2]
            );

            return new Intl.DateTimeFormat("es-CR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            }).format(fechaLocal);
        }

        function mostrarHora(hora) {

            const partes = hora.split(":").map(Number);

            const horas = partes[0];
            const minutos = String(partes[1]).padStart(2, "0");

            const hora12 = horas % 12 || 12;
            const periodo = horas >= 12 ? "p. m." : "a. m.";

            return hora12 + ":" + minutos + " " + periodo;
        }


        // ======================================
        // CONTADORES
        // ======================================

        const proximas = citas
            .filter(esProxima)
            .sort(function (a, b) {
                return inicioCita(a) - inicioCita(b);
            });

        const canceladas = citas.filter(function (cita) {
            return cita.estado === "cancelada";
        });

        const esperaPendiente = solicitudes.filter(
            function (solicitud) {
                return solicitud.estado === "pendiente";
            }
        );

        document.getElementById(
            "adminTotalProximas"
        ).textContent = proximas.length;

        document.getElementById(
            "adminTotalCanceladas"
        ).textContent = canceladas.length;

        document.getElementById(
            "adminTotalEspera"
        ).textContent = esperaPendiente.length;


        // ======================================
        // CONSTRUIR TABLAS
        // ======================================

        function agregarCelda(fila, texto) {

            const celda = document.createElement("td");

            celda.textContent = texto;
            fila.appendChild(celda);

            return celda;
        }

        function agregarEstado(fila, estadoTexto) {

            const celda = document.createElement("td");
            const etiqueta = document.createElement("span");

            const estados = {
                confirmada: "Confirmada",
                pendiente: "Pendiente",
                cancelada: "Cancelada",
                contactada: "Contactada"
            };

            const clases = {
                confirmada: "status-confirmed",
                pendiente: "status-pending",
                cancelada: "status-cancelled",
                contactada: "status-confirmed"
            };

            etiqueta.className =
                "status " + (clases[estadoTexto] || "status-pending");

            etiqueta.textContent =
                estados[estadoTexto] || "Sin estado";

            celda.appendChild(etiqueta);
            fila.appendChild(celda);
        }

        function mostrarVacio(tabla, columnas, texto) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = columnas;
            celda.textContent = texto;

            fila.appendChild(celda);
            tabla.appendChild(fila);
        }


        // ======================================
        // TABLA DE PRÓXIMAS CITAS
        // ======================================

        const tablaCitas = document.getElementById(
            "adminTablaCitas"
        );

        tablaCitas.replaceChildren();

        if (proximas.length === 0) {

            mostrarVacio(
                tablaCitas,
                5,
                "No hay citas próximas registradas."
            );

        } else {

            proximas.slice(0, 6).forEach(function (cita) {

                const fila = document.createElement("tr");

                agregarCelda(
                    fila,
                    cita.correo || "Cliente sin identificar"
                );

                agregarCelda(fila, cita.servicio);
                agregarCelda(fila, mostrarFecha(cita.fecha));
                agregarCelda(fila, mostrarHora(cita.hora));
                agregarEstado(fila, cita.estado);

                tablaCitas.appendChild(fila);
            });
        }


        // ======================================
        // TABLA DE LISTA DE ESPERA
        // ======================================

        const tablaEspera = document.getElementById(
            "adminTablaEspera"
        );

        tablaEspera.replaceChildren();

        esperaPendiente.sort(function (a, b) {
            return (b.creadaEn || "").localeCompare(
                a.creadaEn || ""
            );
        });

        if (esperaPendiente.length === 0) {

            mostrarVacio(
                tablaEspera,
                4,
                "No hay solicitudes pendientes."
            );

        } else {

            esperaPendiente.slice(0, 6).forEach(
                function (solicitud) {

                    const fila = document.createElement("tr");

                    agregarCelda(
                        fila,
                        solicitud.nombre ||
                        solicitud.correo ||
                        "Cliente"
                    );

                    agregarCelda(fila, solicitud.servicio);

                    agregarCelda(
                        fila,
                        mostrarFecha(solicitud.fecha)
                    );

                    agregarEstado(fila, solicitud.estado);

                    tablaEspera.appendChild(fila);
                }
            );
        }


        // ======================================
        // CERRAR SESIÓN
        // ======================================

        document.getElementById("logoutButton")
            .addEventListener("click", function () {

                sessionStorage.removeItem(
                    "citafacilSesionDemo"
                );

                window.location.replace("../index.html");
            });


        // Mostrar el panel luego de validar el perfil
        document.getElementById("adminApp").hidden = false;

    });
}
