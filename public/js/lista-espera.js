
/*
 * CitaFácil - Lista de espera
 * Servicios compartidos con administración.
 * Datos de demostración en localStorage.
 */

document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("esperaForm");

    if (!formulario) {
        return;
    }

    const CLAVE_SERVICIOS = "citafacilServiciosDemo";
    const CLAVE_ESPERA = "citafacilEsperaDemo";
    const NEGOCIO = "Estudio Nube";

    const servicioInput = document.getElementById(
        "esperaServicio"
    );

    const fechaInput = document.getElementById(
        "esperaFecha"
    );

    const mensaje = document.getElementById(
        "esperaMessage"
    );

    const tabla = document.getElementById(
        "esperaTabla"
    );

    const avisoVacio = document.getElementById(
        "esperaVacia"
    );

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


    // ==========================================
    // CATÁLOGO COMPARTIDO
    // ==========================================

    const serviciosIniciales = [
        {
            id: "corte",
            nombre: "Corte de cabello",
            duracion: 45,
            activo: true
        },
        {
            id: "peinado",
            nombre: "Corte y peinado",
            duracion: 60,
            activo: true
        },
        {
            id: "tratamiento",
            nombre: "Tratamiento capilar",
            duracion: 90,
            activo: true
        }
    ];

    function obtenerCatalogo() {

        try {
            const guardados = localStorage.getItem(
                CLAVE_SERVICIOS
            );

            if (guardados === null) {
                return serviciosIniciales;
            }

            const datos = JSON.parse(guardados);

            return Array.isArray(datos) ? datos : [];

        } catch (error) {
            return [];
        }
    }

    function obtenerServicio(id) {

        return obtenerCatalogo().find(function (servicio) {

            return servicio.id === id &&
                   servicio.activo === true;
        });
    }

    function mostrarServicios() {

        servicioInput.replaceChildren();

        const activos = obtenerCatalogo().filter(
            function (servicio) {

                return servicio.activo === true &&
                       Number(servicio.duracion) > 0;
            }
        );

        const opcionInicial = document.createElement("option");

        opcionInicial.value = "";
        opcionInicial.textContent =
            "Seleccioná un servicio";

        servicioInput.appendChild(opcionInicial);

        activos.forEach(function (servicio) {

            const opcion = document.createElement("option");

            opcion.value = servicio.id;

            opcion.textContent =
                servicio.nombre + " · " +
                servicio.duracion + " minutos";

            servicioInput.appendChild(opcion);
        });

        if (activos.length === 0) {

            opcionInicial.textContent =
                "No hay servicios disponibles";

            servicioInput.disabled = true;

        } else {

            servicioInput.disabled = false;
        }
    }


    // ==========================================
    // FECHAS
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

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return new Date(anio, mes - 1, dia);
    }

    function mostrarFecha(fecha) {

        return new Intl.DateTimeFormat("es-CR", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }).format(convertirFecha(fecha));
    }


    // ==========================================
    // DATOS DE LISTA DE ESPERA
    // ==========================================

    function obtenerSolicitudes() {

        try {
            const datos = JSON.parse(
                localStorage.getItem(CLAVE_ESPERA)
            );

            return Array.isArray(datos) ? datos : [];

        } catch (error) {
            return [];
        }
    }

    function guardarSolicitudes(solicitudes) {

        try {
            localStorage.setItem(
                CLAVE_ESPERA,
                JSON.stringify(solicitudes)
            );

            return true;

        } catch (error) {
            return false;
        }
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
    // TABLA DE SOLICITUDES
    // ==========================================

    function renderizarSolicitudes() {

        tabla.replaceChildren();

        const misSolicitudes = obtenerSolicitudes()
            .filter(function (solicitud) {

                return solicitud.correo === sesion.correo &&
                       solicitud.negocio === NEGOCIO;
            })
            .sort(function (a, b) {

                return (b.creadaEn || "").localeCompare(
                    a.creadaEn || ""
                );
            });

        avisoVacio.hidden = misSolicitudes.length > 0;

        misSolicitudes.forEach(function (solicitud) {

            const fila = document.createElement("tr");

            // SERVICIO
            const celdaServicio = document.createElement("td");

            const nombre = document.createElement("strong");
            nombre.textContent = solicitud.servicio;

            celdaServicio.appendChild(nombre);
            fila.appendChild(celdaServicio);

            // FECHA
            const celdaFecha = document.createElement("td");

            celdaFecha.textContent = mostrarFecha(
                solicitud.fecha
            );

            fila.appendChild(celdaFecha);

            // ESTADO
            const celdaEstado = document.createElement("td");
            const estado = document.createElement("span");

            if (solicitud.estado === "contactada") {

                estado.className =
                    "status status-confirmed";

                estado.textContent = "Contactada";

            } else {

                estado.className = "status status-pending";
                estado.textContent = "Pendiente";
            }

            celdaEstado.appendChild(estado);
            fila.appendChild(celdaEstado);

            tabla.appendChild(fila);
        });
    }


    // ==========================================
    // REGISTRAR SOLICITUD
    // ==========================================

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();
        limpiarMensaje();

        const servicioId = servicioInput.value;
        const servicio = obtenerServicio(servicioId);

        const fecha = fechaInput.value;

        if (!servicio || !fecha) {

            mostrarMensaje(
                "Seleccioná un servicio activo y una fecha."
            );

            return;
        }

        if (fecha < fechaActual()) {

            mostrarMensaje(
                "La fecha no puede ser anterior a hoy."
            );

            return;
        }

        if (convertirFecha(fecha).getDay() === 0) {

            mostrarMensaje(
                "Estudio Nube no atiende los domingos."
            );

            return;
        }

        const solicitudes = obtenerSolicitudes();

        const duplicada = solicitudes.some(
            function (solicitud) {

                return solicitud.correo === sesion.correo &&
                       solicitud.negocio === NEGOCIO &&
                       solicitud.servicioId === servicioId &&
                       solicitud.fecha === fecha &&
                       solicitud.estado === "pendiente";
            }
        );

        if (duplicada) {

            mostrarMensaje(
                "Ya tenés una solicitud pendiente " +
                "para ese servicio y fecha."
            );

            return;
        }

        const nuevaSolicitud = {
            id: "espera-" + Date.now(),
            correo: sesion.correo,
            nombre: sesion.nombre,
            negocio: NEGOCIO,
            servicioId: servicio.id,
            servicio: servicio.nombre,
            fecha: fecha,
            estado: "pendiente",
            creadaEn: new Date().toISOString()
        };

        solicitudes.push(nuevaSolicitud);

        if (!guardarSolicitudes(solicitudes)) {

            mostrarMensaje(
                "No fue posible guardar la solicitud."
            );

            return;
        }

        formulario.reset();
        renderizarSolicitudes();

        mostrarMensaje(
            "Solicitud registrada correctamente " +
            "en modo demostración. Queda pendiente " +
            "de revisión por el administrador.",
            "success"
        );
    });


    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    fechaInput.min = fechaActual();

    servicioInput.addEventListener(
        "change",
        limpiarMensaje
    );

    fechaInput.addEventListener(
        "change",
        limpiarMensaje
    );

    mostrarServicios();
    renderizarSolicitudes();

});
