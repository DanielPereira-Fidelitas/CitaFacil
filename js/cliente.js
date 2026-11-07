
/*
 * CitaFácil - Funciones comunes del cliente
 * Acceso de demostración y datos del usuario.
 *
 * La autenticación real se hará con PHP.
 */

// Leer la sesión de demostración
let sesionCliente = null;

try {
    const datos = sessionStorage.getItem(
        "citafacilSesionDemo"
    );

    if (datos) {
        sesionCliente = JSON.parse(datos);
    }

} catch (error) {
    sesionCliente = null;
}


// Verificar el perfil
if (!sesionCliente || sesionCliente.rol !== "cliente") {

    window.location.replace("../index.html");

} else {

    document.addEventListener("DOMContentLoaded", function () {

        const nombreCompleto = sesionCliente.nombre;
        const primerNombre = nombreCompleto.split(" ")[0];

        // Obtener iniciales para el avatar
        const iniciales = nombreCompleto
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


        // Actualizar un elemento solamente si existe
        function actualizarTexto(id, texto) {

            const elemento = document.getElementById(id);

            if (elemento) {
                elemento.textContent = texto;
            }

        }


        // Datos comunes a todas las pantallas
        actualizarTexto("sidebarNombre", nombreCompleto);
        actualizarTexto("topbarNombre", nombreCompleto);

        actualizarTexto("sidebarAvatar", iniciales);
        actualizarTexto("topbarAvatar", iniciales);

        // Este elemento solo existe en el dashboard
        actualizarTexto("bienvenidaNombre", primerNombre);


        // Cerrar sesión
        const logoutButton = document.getElementById(
            "logoutButton"
        );

        if (logoutButton) {

            logoutButton.addEventListener("click", function () {

                sessionStorage.removeItem(
                    "citafacilSesionDemo"
                );

                window.location.replace("../index.html");

            });

        }


        // Mostrar el contenido una vez validado
        const aplicacion = document.getElementById(
            "clienteApp"
        );

        if (aplicacion) {
            aplicacion.hidden = false;
        }

    });

}
