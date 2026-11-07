
/*
 * CitaFácil - Acceso y registro
 *
 * Credenciales de demostración.
 * La autenticación definitiva será con PHP.
 */

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // FUNCIONES GENERALES
    // ==========================================

    function mostrarMensaje(elemento, texto, tipo) {
        elemento.textContent = texto;
        elemento.className = "form-message " + tipo;
    }

    function limpiarMensaje(elemento) {
        elemento.textContent = "";
        elemento.className = "form-message";
    }


    // ==========================================
    // INICIO DE SESIÓN
    // ==========================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const loginButton = document.getElementById("loginButton");
        const loginMessage = document.getElementById("loginMessage");

        const usuariosPrueba = [
            {
                correo: "usuario@prueba.com",
                contrasena: "1234",
                nombre: "Usuario de prueba",
                rol: "cliente"
            },
            {
                correo: "admin@prueba.com",
                contrasena: "1234",
                nombre: "Administrador de prueba",
                rol: "administrador"
            }
        ];

        // Limpiar cualquier sesión anterior al volver al login.
        sessionStorage.removeItem("citafacilSesionDemo");

        loginButton.disabled = false;

        emailInput.addEventListener("input", function () {
            limpiarMensaje(loginMessage);
        });

        passwordInput.addEventListener("input", function () {
            limpiarMensaje(loginMessage);
        });

        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const correo = emailInput.value.trim().toLowerCase();
            const contrasena = passwordInput.value;

            limpiarMensaje(loginMessage);

            if (correo === "" || contrasena === "") {
                mostrarMensaje(
                    loginMessage,
                    "Completá todos los campos.",
                    "error"
                );
                return;
            }

            if (!emailInput.validity.valid) {
                mostrarMensaje(
                    loginMessage,
                    "Ingresá un correo electrónico válido.",
                    "error"
                );
                return;
            }

            const usuario = usuariosPrueba.find(function (item) {
                return item.correo === correo &&
                       item.contrasena === contrasena;
            });

            if (!usuario) {
                mostrarMensaje(
                    loginMessage,
                    "Correo o contraseña incorrectos.",
                    "error"
                );
                return;
            }

            // Guardar únicamente datos del perfil,
            // nunca la contraseña.
            sessionStorage.setItem(
                "citafacilSesionDemo",
                JSON.stringify({
                    correo: usuario.correo,
                    nombre: usuario.nombre,
                    rol: usuario.rol
                })
            );

            // Redirigir según el perfil del usuario.
            if (usuario.rol === "administrador") {

                window.location.href = "pages/admin.html";

            } else {

                window.location.href = "pages/cliente.html";
            }

        });
    }


    // ==========================================
    // REGISTRO DE CLIENTES
    // ==========================================

    const registroForm = document.getElementById("registroForm");

    if (registroForm) {

        const nombreInput = document.getElementById("nombre");
        const correoInput = document.getElementById("correoRegistro");
        const contrasenaInput = document.getElementById(
            "contrasenaRegistro"
        );
        const confirmarInput = document.getElementById(
            "confirmarContrasena"
        );

        const registroButton = document.getElementById(
            "registroButton"
        );
        const registroMessage = document.getElementById(
            "registroMessage"
        );

        registroButton.disabled = false;

        const campos = [
            nombreInput,
            correoInput,
            contrasenaInput,
            confirmarInput
        ];

        campos.forEach(function (campo) {
            campo.addEventListener("input", function () {
                limpiarMensaje(registroMessage);
            });
        });

        registroForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const nombre = nombreInput.value.trim();
            const correo = correoInput.value.trim().toLowerCase();
            const contrasena = contrasenaInput.value;
            const confirmar = confirmarInput.value;

            limpiarMensaje(registroMessage);

            if (!nombre || !correo || !contrasena || !confirmar) {
                mostrarMensaje(
                    registroMessage,
                    "Completá todos los campos.",
                    "error"
                );
                return;
            }

            if (nombre.split(/\s+/).length < 2) {
                mostrarMensaje(
                    registroMessage,
                    "Ingresá tu nombre y al menos un apellido.",
                    "error"
                );
                return;
            }

            if (!correoInput.validity.valid) {
                mostrarMensaje(
                    registroMessage,
                    "Ingresá un correo electrónico válido.",
                    "error"
                );
                return;
            }

            if (contrasena.length < 8) {
                mostrarMensaje(
                    registroMessage,
                    "La contraseña debe tener al menos 8 caracteres.",
                    "error"
                );
                return;
            }

            if (contrasena !== confirmar) {
                mostrarMensaje(
                    registroMessage,
                    "Las contraseñas no coinciden.",
                    "error"
                );
                return;
            }

            mostrarMensaje(
                registroMessage,
                "Datos válidos. El registro real estará " +
                "disponible al integrar PHP.",
                "success"
            );

            // No guardamos contraseñas en el navegador.
            registroForm.reset();

        });
    }

});
