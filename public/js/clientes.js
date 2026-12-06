/*
 * CitaFácil - Administración de clientes (RF-03)
 * Migrado de localStorage a MySQL: usa UserController (apiList / apiUpdate).
 * BASE_URL la define panel_header.php.
 */

document.addEventListener("DOMContentLoaded", function () {

    const tabla = document.getElementById("tablaClientes");
    const buscador = document.getElementById("buscarCliente");
    const formulario = document.getElementById("editarClienteForm");

    const idInput = document.getElementById("clienteId");
    const nombreInput = document.getElementById("clienteNombre");
    const correoInput = document.getElementById("clienteCorreo");
    const telefonoInput = document.getElementById("clienteTelefono");

    const guardarButton = document.getElementById("guardarCliente");
    const cancelarButton = document.getElementById("cancelarCliente");

    const mensajeTabla = document.getElementById("clientesMessage");
    const mensajeFormulario = document.getElementById("editarClienteMessage");

    let clientes = [];


    // ---------- Mensajes ----------
    function mostrarMensaje(elemento, texto, tipo) {
        elemento.textContent = texto;
        elemento.className = "form-message " + tipo;
    }

    function limpiarMensaje(elemento) {
        elemento.textContent = "";
        elemento.className = "form-message";
    }


    // ---------- Cargar desde el servidor ----------
    async function cargarClientes() {
        try {
            const respuesta = await fetch(BASE_URL + "/user/apiList");
            const usuarios = await respuesta.json();

            clientes = usuarios.filter(function (usuario) {
                return usuario.rol === "cliente";
            });

            renderizarClientes();

        } catch (error) {
            mostrarMensaje(
                mensajeTabla,
                "No se pudieron cargar los clientes.",
                "error"
            );
        }
    }


    // ---------- Contadores ----------
    function actualizarContadores() {
        const conTelefono = clientes.filter(function (cliente) {
            return Boolean(cliente.telefono);
        }).length;

        document.getElementById("totalClientes").textContent = clientes.length;
        document.getElementById("clientesConTelefono").textContent = conTelefono;
    }


    // ---------- Tabla ----------
    function agregarCelda(fila, texto) {
        const celda = document.createElement("td");
        celda.textContent = texto;
        fila.appendChild(celda);
    }

    function renderizarClientes() {

        tabla.replaceChildren();
        actualizarContadores();

        const busqueda = buscador.value.trim().toLowerCase();

        const encontrados = clientes.filter(function (cliente) {
            return (cliente.name || "").toLowerCase().includes(busqueda) ||
                   (cliente.email || "").toLowerCase().includes(busqueda);
        });

        if (encontrados.length === 0) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 4;
            celda.textContent = "No se encontraron clientes.";

            fila.appendChild(celda);
            tabla.appendChild(fila);
            return;
        }

        encontrados.forEach(function (cliente) {

            const fila = document.createElement("tr");

            const celdaNombre = document.createElement("td");
            const nombre = document.createElement("strong");
            nombre.textContent = cliente.name;
            celdaNombre.appendChild(nombre);
            fila.appendChild(celdaNombre);

            agregarCelda(fila, cliente.email);
            agregarCelda(fila, cliente.telefono || "Sin registrar");

            const celdaAcciones = document.createElement("td");
            const boton = document.createElement("button");

            boton.type = "button";
            boton.className = "appointment-action-btn";
            boton.textContent = "Editar";
            boton.dataset.id = cliente.id;

            celdaAcciones.appendChild(boton);
            fila.appendChild(celdaAcciones);

            tabla.appendChild(fila);
        });
    }


    // ---------- Editar ----------
    function abrirEdicion(id) {

        const cliente = clientes.find(function (item) {
            return String(item.id) === String(id);
        });

        if (!cliente) {
            return;
        }

        idInput.value = cliente.id;
        nombreInput.value = cliente.name;
        correoInput.value = cliente.email;
        telefonoInput.value = cliente.telefono || "";

        nombreInput.disabled = false;
        telefonoInput.disabled = false;
        guardarButton.disabled = false;
        cancelarButton.hidden = false;

        limpiarMensaje(mensajeFormulario);
        limpiarMensaje(mensajeTabla);

        document.getElementById("panelEditarCliente")
            .scrollIntoView({ behavior: "smooth", block: "start" });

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


    // ---------- Guardar (la validación real está en PHP) ----------
    formulario.addEventListener("submit", async function (event) {

        event.preventDefault();
        limpiarMensaje(mensajeFormulario);

        const id = idInput.value;

        if (!id) {
            return;
        }

        const cliente = clientes.find(function (item) {
            return String(item.id) === String(id);
        });

        guardarButton.disabled = true;

        try {
            const respuesta = await fetch(BASE_URL + "/user/apiUpdate/" + id, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: nombreInput.value,
                    email: cliente.email,
                    telefono: telefonoInput.value,
                    rol: "cliente"
                })
            });

            const resultado = await respuesta.json();

            if (!resultado.success) {
                mostrarMensaje(mensajeFormulario, resultado.message, "error");
                guardarButton.disabled = false;
                return;
            }

            cerrarEdicion();
            await cargarClientes();

            mostrarMensaje(
                mensajeTabla,
                "Información actualizada correctamente.",
                "success"
            );

        } catch (error) {
            mostrarMensaje(
                mensajeFormulario,
                "No fue posible guardar los cambios.",
                "error"
            );
            guardarButton.disabled = false;
        }
    });


    // ---------- Eventos ----------
    tabla.addEventListener("click", function (event) {
        const boton = event.target.closest("button[data-id]");

        if (boton) {
            abrirEdicion(boton.dataset.id);
        }
    });

    buscador.addEventListener("input", function () {
        limpiarMensaje(mensajeTabla);
        renderizarClientes();
    });

    cancelarButton.addEventListener("click", cerrarEdicion);

    [nombreInput, telefonoInput].forEach(function (campo) {
        campo.addEventListener("input", function () {
            limpiarMensaje(mensajeFormulario);
        });
    });


    cargarClientes();
});
