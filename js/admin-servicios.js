
/*
 * CitaFácil - Administración de servicios
 *
 * Simulación de frontend.
 * Los datos se guardan en localStorage.
 * La gestión definitiva será con PHP y MySQL.
 */

// ==========================================
// CONTROL DE ACCESO
// ==========================================

let sesionServicios = null;

try {
    sesionServicios = JSON.parse(
        sessionStorage.getItem("citafacilSesionDemo")
    );
} catch (error) {
    sesionServicios = null;
}

if (
    !sesionServicios ||
    sesionServicios.rol !== "administrador"
) {

    window.location.replace("../index.html");

} else {

    document.addEventListener("DOMContentLoaded", function () {

        const CLAVE_SERVICIOS = "citafacilServiciosDemo";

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

        const tabla = document.getElementById("tablaServicios");

        const formulario = document.getElementById("servicioForm");

        const idInput = document.getElementById("servicioId");

        const nombreInput = document.getElementById(
            "servicioNombre"
        );

        const descripcionInput = document.getElementById(
            "servicioDescripcion"
        );

        const duracionInput = document.getElementById(
            "servicioDuracion"
        );

        const mensajeFormulario = document.getElementById(
            "formServicioMessage"
        );

        const mensajeLista = document.getElementById(
            "serviciosMessage"
        );

        const tituloFormulario = document.getElementById(
            "tituloFormularioServicio"
        );

        const descripcionFormulario = document.getElementById(
            "descripcionFormularioServicio"
        );

        const botonGuardar = document.getElementById(
            "guardarServicio"
        );

        const botonCancelar = document.getElementById(
            "cancelarEdicionServicio"
        );


        // ======================================
        // PERFIL DEL ADMINISTRADOR
        // ======================================

        const nombreAdmin =
            sesionServicios.nombre || "Administrador";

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

        document.getElementById("sidebarNombre").textContent =
            nombreAdmin;

        document.getElementById("topbarNombre").textContent =
            nombreAdmin;

        document.getElementById("sidebarAvatar").textContent =
            iniciales;

        document.getElementById("topbarAvatar").textContent =
            iniciales;


        // ======================================
        // DATOS DE SERVICIOS
        // ======================================

        function leerServicios() {

            try {
                const guardados = localStorage.getItem(
                    CLAVE_SERVICIOS
                );

                if (guardados === null) {

                    const iniciales = serviciosIniciales.map(
                        function (servicio) {
                            return { ...servicio };
                        }
                    );

                    localStorage.setItem(
                        CLAVE_SERVICIOS,
                        JSON.stringify(iniciales)
                    );

                    return iniciales;
                }

                const datos = JSON.parse(guardados);

                return Array.isArray(datos) ? datos : [];

            } catch (error) {
                return serviciosIniciales.map(function (servicio) {
                    return { ...servicio };
                });
            }
        }


        function guardarServicios(servicios) {

            try {
                localStorage.setItem(
                    CLAVE_SERVICIOS,
                    JSON.stringify(servicios)
                );

                return true;

            } catch (error) {
                return false;
            }
        }


        // ======================================
        // MENSAJES
        // ======================================

        function mostrarMensaje(elemento, texto, tipo) {

            elemento.textContent = texto;
            elemento.className = "form-message " + tipo;
        }


        function limpiarMensaje(elemento) {

            elemento.textContent = "";
            elemento.className = "form-message";
        }


        // ======================================
        // TABLA DE SERVICIOS
        // ======================================

        function crearCelda(fila) {

            const celda = document.createElement("td");

            fila.appendChild(celda);

            return celda;
        }


        function crearBoton(texto, accion, id, claseExtra = "") {

            const boton = document.createElement("button");

            boton.type = "button";
            boton.textContent = texto;

            boton.className =
                "appointment-action-btn " + claseExtra;

            boton.dataset.accion = accion;
            boton.dataset.id = id;

            return boton;
        }


        function actualizarContadores(servicios) {

            const activos = servicios.filter(function (servicio) {
                return servicio.activo;
            }).length;

            document.getElementById(
                "totalServicios"
            ).textContent = servicios.length;

            document.getElementById(
                "serviciosActivos"
            ).textContent = activos;

            document.getElementById(
                "serviciosInactivos"
            ).textContent = servicios.length - activos;
        }


        function renderizarServicios() {

            const servicios = leerServicios();

            tabla.replaceChildren();

            actualizarContadores(servicios);

            if (servicios.length === 0) {

                const fila = document.createElement("tr");
                const celda = crearCelda(fila);

                celda.colSpan = 4;
                celda.textContent =
                    "Todavía no hay servicios registrados.";

                tabla.appendChild(fila);
                return;
            }

            servicios.forEach(function (servicio) {

                const fila = document.createElement("tr");

                // NOMBRE Y DESCRIPCIÓN
                const celdaNombre = crearCelda(fila);

                const nombre = document.createElement("strong");
                nombre.textContent = servicio.nombre;

                const descripcion = document.createElement("span");
                descripcion.textContent = servicio.descripcion;

                celdaNombre.appendChild(nombre);
                celdaNombre.appendChild(descripcion);

                // DURACIÓN
                crearCelda(fila).textContent =
                    servicio.duracion + " min";

                // ESTADO
                const celdaEstado = crearCelda(fila);

                const estado = document.createElement("span");

                estado.className = servicio.activo
                    ? "status status-confirmed"
                    : "status status-cancelled";

                estado.textContent = servicio.activo
                    ? "Activo"
                    : "Inactivo";

                celdaEstado.appendChild(estado);

                // ACCIONES
                const celdaAcciones = crearCelda(fila);
                const acciones = document.createElement("div");

                acciones.className = "admin-service-actions";

                acciones.appendChild(
                    crearBoton(
                        "Editar",
                        "editar",
                        servicio.id
                    )
                );

                acciones.appendChild(
                    crearBoton(
                        servicio.activo ? "Desactivar" : "Activar",
                        "estado",
                        servicio.id,
                        servicio.activo ? "danger" : ""
                    )
                );

                celdaAcciones.appendChild(acciones);
                tabla.appendChild(fila);
            });
        }


        // ======================================
        // FORMULARIO
        // ======================================

        function reiniciarFormulario() {

            formulario.reset();
            idInput.value = "";

            tituloFormulario.textContent = "Nuevo servicio";

            descripcionFormulario.textContent =
                "Completá los datos para agregar " +
                "un servicio al catálogo.";

            botonGuardar.textContent = "Agregar servicio";
            botonCancelar.hidden = true;

            limpiarMensaje(mensajeFormulario);
        }


        function editarServicio(id) {

            const servicio = leerServicios().find(
                function (item) {
                    return item.id === id;
                }
            );

            if (!servicio) {
                return;
            }

            idInput.value = servicio.id;
            nombreInput.value = servicio.nombre;
            descripcionInput.value = servicio.descripcion;
            duracionInput.value = servicio.duracion;

            tituloFormulario.textContent = "Editar servicio";

            descripcionFormulario.textContent =
                "Actualizá el nombre, la descripción " +
                "o la duración del servicio.";

            botonGuardar.textContent = "Guardar cambios";
            botonCancelar.hidden = false;

            limpiarMensaje(mensajeFormulario);
            limpiarMensaje(mensajeLista);

            document.getElementById("panelFormularioServicio")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            nombreInput.focus();
        }


        formulario.addEventListener("submit", function (event) {

            event.preventDefault();

            limpiarMensaje(mensajeFormulario);
            limpiarMensaje(mensajeLista);

            const idActual = idInput.value;

            const nombre = nombreInput.value.trim();
            const descripcion = descripcionInput.value.trim();
            const duracion = Number(duracionInput.value);

            if (
                nombre.length < 3 ||
                nombre.length > 80
            ) {
                mostrarMensaje(
                    mensajeFormulario,
                    "El nombre debe tener entre 3 y 80 caracteres.",
                    "error"
                );
                return;
            }

            if (
                descripcion.length < 10 ||
                descripcion.length > 200
            ) {
                mostrarMensaje(
                    mensajeFormulario,
                    "La descripción debe tener entre 10 y 200 caracteres.",
                    "error"
                );
                return;
            }

            if (
                !Number.isInteger(duracion) ||
                duracion < 15 ||
                duracion > 240 ||
                duracion % 5 !== 0
            ) {
                mostrarMensaje(
                    mensajeFormulario,
                    "La duración debe estar entre 15 y 240 " +
                    "minutos, en intervalos de 5.",
                    "error"
                );
                return;
            }

            const servicios = leerServicios();

            const nombreRepetido = servicios.some(
                function (servicio) {

                    return servicio.id !== idActual &&
                        servicio.nombre.toLowerCase() ===
                        nombre.toLowerCase();
                }
            );

            if (nombreRepetido) {
                mostrarMensaje(
                    mensajeFormulario,
                    "Ya existe un servicio con ese nombre.",
                    "error"
                );
                return;
            }

            if (idActual) {

                const indice = servicios.findIndex(
                    function (servicio) {
                        return servicio.id === idActual;
                    }
                );

                if (indice === -1) {
                    mostrarMensaje(
                        mensajeFormulario,
                        "No se encontró el servicio.",
                        "error"
                    );
                    return;
                }

                servicios[indice].nombre = nombre;
                servicios[indice].descripcion = descripcion;
                servicios[indice].duracion = duracion;

            } else {

                servicios.push({
                    id: "servicio-" + Date.now(),
                    nombre: nombre,
                    descripcion: descripcion,
                    duracion: duracion,
                    activo: true
                });
            }

            if (!guardarServicios(servicios)) {

                mostrarMensaje(
                    mensajeFormulario,
                    "No fue posible guardar los cambios.",
                    "error"
                );
                return;
            }

            const operacion = idActual
                ? "actualizado"
                : "registrado";

            reiniciarFormulario();
            renderizarServicios();

            mostrarMensaje(
                mensajeLista,
                "Servicio " + operacion +
                " correctamente en modo demostración.",
                "success"
            );
        });


        // ======================================
        // ACTIVAR / DESACTIVAR
        // ======================================

        function cambiarEstado(id) {

            const servicios = leerServicios();

            const servicio = servicios.find(function (item) {
                return item.id === id;
            });

            if (!servicio) {
                return;
            }

            servicio.activo = !servicio.activo;

            if (!guardarServicios(servicios)) {

                mostrarMensaje(
                    mensajeLista,
                    "No fue posible cambiar el estado.",
                    "error"
                );
                return;
            }

            renderizarServicios();

            mostrarMensaje(
                mensajeLista,
                servicio.activo
                    ? "Servicio activado correctamente."
                    : "Servicio desactivado. Las citas existentes " +
                      "no se modifican.",
                "success"
            );
        }


        // ======================================
        // EVENTOS DE BOTONES
        // ======================================

        tabla.addEventListener("click", function (event) {

            const boton = event.target.closest(
                "button[data-accion]"
            );

            if (!boton) {
                return;
            }

            const accion = boton.dataset.accion;
            const id = boton.dataset.id;

            if (accion === "editar") {
                editarServicio(id);
            }

            if (accion === "estado") {
                cambiarEstado(id);
            }
        });


        botonCancelar.addEventListener("click", function () {
            reiniciarFormulario();
        });


        [nombreInput, descripcionInput, duracionInput]
            .forEach(function (campo) {

                campo.addEventListener("input", function () {
                    limpiarMensaje(mensajeFormulario);
                });
            });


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


        // ======================================
        // INICIALIZACIÓN
        // ======================================

        renderizarServicios();

        document.getElementById("adminApp").hidden = false;

    });
}
