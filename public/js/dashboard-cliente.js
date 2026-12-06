
/*
 * CitaFácil - Dashboard del cliente
 * Datos de demostración almacenados en el navegador.
 *
 * Las consultas reales se implementarán con PHP y MySQL.
 */

document.addEventListener("DOMContentLoaded", function () {

    const tabla = document.getElementById("citasDashboardBody");

    if (!tabla) {
        return;
    }

    const CLAVE_CITAS = "citafacilCitasDemo";
    const CLAVE_ESPERA = "citafacilEsperaDemo";
    const NEGOCIO = "Estudio Nube";

    // ==========================================
    // OBTENER SESIÓN DE PRUEBA
    // ==========================================

    let sesion = null;

    try {
        sesion = JSON.parse(
            sessionStorage.getItem("citafacilSesionDemo")
        );
    } catch (error) {
        sesion = null;
    }

    if (!sesion || sesion.rol !== "cliente") {
        return;
    }

    // ==========================================
    // RECUPERAR DATOS LOCALES
    // ==========================================

    function leerDatos(clave) {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));

            return Array.isArray(datos) ? datos : [];
        } catch (error) {
            return [];
        }
    }

    function obtenerMisCitas() {
        return leerDatos(CLAVE_CITAS).filter(function (cita) {
            return cita.correo === sesion.correo &&
                   cita.negocio === NEGOCIO;
        });
    }

    function obtenerMisSolicitudes() {
        return leerDatos(CLAVE_ESPERA).filter(function (solicitud) {
            return solicitud.correo === sesion.correo &&
                   solicitud.negocio === NEGOCIO;
        });
    }

    // ==========================================
    // FECHAS Y HORAS
    // ==========================================

    function convertirFecha(fecha) {
        const partes = fecha.split("-").map(Number);

        return new Date(
            partes[0],
            partes[1] - 1,
            partes[2]
        );
    }

    function obtenerInicio(cita) {
        return new Date(cita.fecha + "T" + cita.hora + ":00");
    }

    function obtenerFinal(cita) {
        return new Date(
            obtenerInicio(cita).getTime() +
            Number(cita.duracion) * 60000
        );
    }

    function esProxima(cita) {
        if (
            cita.estado === "cancelada" ||
            cita.estado === "completada"
        ) {
            return false;
        }

        return obtenerInicio(cita).getTime() > Date.now();
    }

    function esCompletada(cita) {
        if (cita.estado === "cancelada") {
            return false;
        }

        if (cita.estado === "completada") {
            return true;
        }

        return obtenerFinal(cita).getTime() <= Date.now();
    }

    function mostrarFecha(fecha) {
        return new Intl.DateTimeFormat("es-CR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }).format(convertirFecha(fecha));
    }

    function mostrarFechaCompleta(fecha) {
        return new Intl.DateTimeFormat("es-CR", {
            weekday: "long",
            day: "numeric",
            month: "long"
        }).format(convertirFecha(fecha));
    }

    function mostrarHora(hora) {
        const partes = hora.split(":").map(Number);

        const horas = partes[0];
        const minutos = String(partes[1]).padStart(2, "0");

        const hora12 = horas % 12 || 12;
        const periodo = horas >= 12 ? "p. m." : "a. m.";

        return hora12 + ":" + minutos + " " + periodo;
    }

    // ==========================================
    // CALCULAR LOS CONTADORES
    // ==========================================

    const citas = obtenerMisCitas();

    const proximas = citas.filter(esProxima);

    const completadas = citas.filter(esCompletada);

    const solicitudesPendientes = obtenerMisSolicitudes()
        .filter(function (solicitud) {
            return solicitud.estado === "pendiente";
        });

    proximas.sort(function (a, b) {
        return obtenerInicio(a).getTime() -
               obtenerInicio(b).getTime();
    });

    document.getElementById("totalProximas").textContent =
        proximas.length;

    document.getElementById("totalCompletadas").textContent =
        completadas.length;

    document.getElementById("totalEspera").textContent =
        solicitudesPendientes.length;

    // ==========================================
    // TARJETA DE LA PRÓXIMA CITA
    // ==========================================

    const tarjeta = document.getElementById("proximaCitaCard");

    if (proximas.length === 0) {

        tarjeta.replaceChildren();

        const aviso = document.createElement("p");

        aviso.textContent =
            "No tenés citas programadas. " +
            "Podés reservar una nueva cita desde el menú.";

        tarjeta.appendChild(aviso);

    } else {

        const cita = proximas[0];
        const fecha = convertirFecha(cita.fecha);

        const mes = new Intl.DateTimeFormat("es-CR", {
            month: "short"
        }).format(fecha).replace(".", "").toUpperCase();

        document.getElementById("proximaMes").textContent =
            mes;

        document.getElementById("proximaDia").textContent =
            fecha.getDate();

        document.getElementById("proximaAnio").textContent =
            fecha.getFullYear();

        document.getElementById("proximaServicio").textContent =
            cita.servicio;

        document.getElementById("proximaNegocio").textContent =
            cita.negocio;

        document.getElementById("proximaFecha").textContent =
            mostrarFechaCompleta(cita.fecha);

        document.getElementById("proximaHora").textContent =
            mostrarHora(cita.hora);

        document.getElementById("proximaDuracion").textContent =
            cita.duracion + " minutos";

        const estado = document.getElementById("proximaEstado");

        if (cita.estado === "pendiente") {
            estado.textContent = "Pendiente";
            estado.className = "status status-pending";
        } else {
            estado.textContent = "Confirmada";
            estado.className = "status status-confirmed";
        }
    }

    // ==========================================
    // TABLA DE PRÓXIMAS CITAS
    // ==========================================

    tabla.replaceChildren();

    const citasVisibles = proximas.slice(0, 3);

    document.getElementById("sinProximas").hidden =
        citasVisibles.length > 0;

    function agregarCelda(fila, texto) {
        const celda = document.createElement("td");

        celda.textContent = texto;
        fila.appendChild(celda);

        return celda;
    }

    citasVisibles.forEach(function (cita) {

        const fila = document.createElement("tr");

        // Servicio y negocio
        const celdaServicio = document.createElement("td");

        const nombre = document.createElement("strong");
        nombre.textContent = cita.servicio;

        const negocio = document.createElement("span");
        negocio.textContent = cita.negocio;

        celdaServicio.appendChild(nombre);
        celdaServicio.appendChild(negocio);

        fila.appendChild(celdaServicio);

        // Fecha
        agregarCelda(fila, mostrarFecha(cita.fecha));

        // Hora
        agregarCelda(fila, mostrarHora(cita.hora));

        // Estado
        const celdaEstado = document.createElement("td");
        const estado = document.createElement("span");

        if (cita.estado === "pendiente") {
            estado.textContent = "Pendiente";
            estado.className = "status status-pending";
        } else {
            estado.textContent = "Confirmada";
            estado.className = "status status-confirmed";
        }

        celdaEstado.appendChild(estado);
        fila.appendChild(celdaEstado);

        tabla.appendChild(fila);

    });

});
