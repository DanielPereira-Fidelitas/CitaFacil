
/*
 * CitaFácil - Administración de clientes
 * Requisito RF-03.
 *
 * Simulación frontend con localStorage.
 * PHP/MySQL implementarán la gestión definitiva.
 */

// ==========================================
// CONTROL DE ACCESO
// ==========================================

let sesionAdminClientes = null;

try {
    sesionAdminClientes = JSON.parse(
        sessionStorage.getItem("citafacilSesionDemo")
    );
} catch (error) {
    sesionAdminClientes = null;
}

if (
    !sesionAdminClientes ||
    sesionAdminClientes.rol !== "administrador"
) {

    window.location.replace("../index.html");

} else {

    document.addEventListener("DOMContentLoaded", function () {

        const CLAVE_CLIENTES = "citafacilClientesDemo";

        // Cliente ficticio que utiliza nuestro login.
        const clientesIniciales = [
            {
                correo: "usuario@prueba.com",
                nombre: "Usuario de prueba",
                telefono: ""
            }
        ];

        const tabla = document.getElementById("tablaClientes");
        const buscador = document.getElementById("buscarCliente");

        const formulario = document.getElementById(
            "editarClienteForm"
        );

        const idInput = document.getElementById("clienteId");
        const nombreInput = document.getElementById(
            "clienteNombre"
        );

        const correoInput = document.getElementById(
            "clienteCorreo"
        );

        const telefonoInput = document.getElementById(
            "clienteTelefono"
        );

        const guardarButton = document.getElementById(
            "guardarCliente"
        );

        const cancelarButton = document.getElementById(
            "cancelarCliente"
        );

        const mensajeTabla = document.getElementById(
            "clientesMessage"
        );

        const mensajeFormulario = document.getElementById(
            "editarClienteMessage"
        );


        // ======================================
        // DATOS DEL ADMINISTRADOR
        // ======================================

        const nombreAdmin =
            sesionAdminClientes.nombre || "Administrador";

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
        // ALMACENAMIENTO LOCAL
        // ======================================

        function leerClientes() {

            try {
                const guardados = localStorage.getItem(
                    CLAVE_CLIENTES
                );

                if (guardados === null) {

                    const iniciales = clientesIniciales.map(
                        function (cliente) {
                            return { ...cliente };
                        }
                    );

                    localStorage.setItem(
                        CLAVE_CLIENTES,
                        JSON.stringify(iniciales)
                    );

                    return iniciales;
                }

                const datos = JSON.parse(guardados);

                return Array.isArray(datos) ? datos : [];

            } catch (error) {
                return clientesIniciales.map(
                    function (cliente) {
                        return { ...cliente };
                    }
                );
            }
        }


        function guardarClientes(clientes) {

            try {
                localStorage.setItem(
                    CLAVE_CLIENTES,
                    JSON.stringify(clientes)
                );

                return true;

            } catch (error) {
                return false;
            }
        }


        function mostrarMensaje(elemento, texto, tipo) {

            elemento.textContent = texto;
            elemento.className = "form-message " + tipo;
        }


        function limpiarMensaje(elemento) {

            elemento.textContent = "";
            elemento.className = "form-message";
        }


        // ======================================
        // CONTADORES
        // ======================================

        function actualizarContadores(clientes) {

            const conTelefono = clientes.filter(
                function (cliente) {
                    return Boolean(cliente.telefono);
                }
            ).length;

            document.getElementById(
                "totalClientes"
            ).textContent = clientes.length;

            document.getElementById(
                "clientesConTelefono"
            ).textContent = conTelefono;
        }


        // ======================================
        // TABLA DE CLIENTES
        // ======================================

        function agregarCelda(fila, texto) {

            const celda = document.createElement("td");

            celda.textContent = texto;
            fila.appendChild(celda);

            return celda;
        }


        function renderizarClientes() {

            tabla.replaceChildren();

            const clientes = leerClientes();

            actualizarContadores(clientes);

            const busqueda = buscador.value
                .trim()
                .toLowerCase();

            const encontrados = clientes.filter(
                function (cliente) {

                    const nombre = (
                        cliente.nombre || ""
                    ).toLowerCase();

                    const correo = (
                        cliente.correo || ""
                    ).toLowerCase();

                    return nombre.includes(busqueda) ||
                           correo.includes(busqueda);
                }
            );


            if (encontrados.length === 0) {

                const fila = document.createElement("tr");
                const celda = document.createElement("td");

                celda.colSpan = 4;
                celda.textContent =
                    "No se encontraron clientes.";

                fila.appendChild(celda);
                tabla.appendChild(fila);

                return;
            }


            encontrados.forEach(function (cliente) {

                const fila = document.createElement("tr");

                // NOMBRE
                const celdaNombre = document.createElement("td");
                const nombre = document.createElement("strong");

                nombre.textContent = cliente.nombre;

                celdaNombre.appendChild(nombre);
                fila.appendChild(celdaNombre);

                // CORREO
                agregarCelda(fila, cliente.correo);

                // TELÉFONO
                agregarCelda(
                    fila,
                    cliente.telefono || "Sin registrar"
                );

                // ACCIONES
                const celdaAcciones = document.createElement("td");

                const boton = document.createElement("button");

                boton.type = "button";
                boton.className = "appointment-action-btn";
                boton.textContent = "Editar";
                boton.dataset.correo = cliente.correo;

                celdaAcciones.appendChild(boton);
                fila.appendChild(celdaAcciones);

                tabla.appendChild(fila);
            });
        }


        // ======================================
        // EDITAR CLIENTE
        // ======================================

        function abrirEdicion(correo) {

            const cliente = leerClientes().find(
                function (item) {
                    return item.correo === correo;
                }
            );

            if (!cliente) {
                return;
            }

            idInput.value = cliente.correo;
            nombreInput.value = cliente.nombre;
            correoInput.value = cliente.correo;
            telefonoInput.value = cliente.telefono || "";

            nombreInput.disabled = false;
            correoInput.disabled = false;
            telefonoInput.disabled = false;

            guardarButton.disabled = false;
            cancelarButton.hidden = false;

            limpiarMensaje(mensajeFormulario);
            limpiarMensaje(mensajeTabla);

            document.getElementById("panelEditarCliente")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            nombreInput.focus();
        }


        function cerrarEdicion() {

            formulario.reset();

            idInput.value = "";

            nombreInput.disabled = true;
            correoInput.disabled = true;
            telefonoInput.disabled = true;

            guardarButton.disabled = true;
            cancelarButton.hidden = true;

            limpiarMensaje(mensajeFormulario);
        }


        // ======================================
        // VALIDAR Y GUARDAR CAMBIOS
        // ======================================

        formulario.addEventListener("submit", function (event) {

            event.preventDefault();

            limpiarMensaje(mensajeFormulario);

            const correoOriginal = idInput.value;
            const nombre = nombreInput.value.trim();
            const telefonoIngresado = telefonoInput.value.trim();

            if (!correoOriginal) {
                return;
            }

            if (
                nombre.length < 3 ||
                nombre.length > 100 ||
                nombre.split(/\s+/).length < 2
            ) {
                mostrarMensaje(
                    mensajeFormulario,
                    "Ingresá el nombre completo " +
                    "del cliente.",
                    "error"
                );
                return;
            }

            // Aceptamos teléfono vacío o uno de ocho dígitos.
            const digitos = telefonoIngresado.replace(
                /[\s-]/g,
                ""
            );

            if (
                telefonoIngresado !== "" &&
                !/^\d{8}$/.test(digitos)
            ) {
                mostrarMensaje(
                    mensajeFormulario,
                    "Ingresá un número de ocho dígitos.",
                    "error"
                );
                return;
            }

            const telefono = digitos
                ? digitos.slice(0, 4) + "-" + digitos.slice(4)
                : "";

            const clientes = leerClientes();

            const indice = clientes.findIndex(
                function (cliente) {
                    return cliente.correo === correoOriginal;
                }
            );

            if (indice === -1) {
                mostrarMensaje(
                    mensajeFormulario,
                    "No se encontró el cliente.",
                    "error"
                );
                return;
            }

            clientes[indice].nombre = nombre;
            clientes[indice].telefono = telefono;

            if (!guardarClientes(clientes)) {
                mostrarMensaje(
                    mensajeFormulario,
                    "No fue posible guardar los cambios.",
                    "error"
                );
                return;
            }

            cerrarEdicion();
            renderizarClientes();

            mostrarMensaje(
                mensajeTabla,
                "Información actualizada correctamente " +
                "en modo demostración.",
                "success"
            );
        });


        // ======================================
        // EVENTOS
        // ======================================

        tabla.addEventListener("click", function (event) {

            const boton = event.target.closest(
                "button[data-correo]"
            );

            if (!boton) {
                return;
            }

            abrirEdicion(boton.dataset.correo);
        });


        buscador.addEventListener("input", function () {
            limpiarMensaje(mensajeTabla);
            renderizarClientes();
        });


        cancelarButton.addEventListener("click", function () {
            cerrarEdicion();
        });


        [nombreInput, telefonoInput].forEach(function (campo) {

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

        renderizarClientes();

        document.getElementById("adminApp").hidden = false;

    });
}
