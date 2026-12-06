
/*
 * CitaFácil - Vista administrativa de recordatorios
 * RF-12 - Demostración visual.
 *
 * No envía correos ni programa notificaciones.
 */

(function () {
    "use strict";

    let sesion = null;

    try {
        sesion = JSON.parse(
            sessionStorage.getItem("citafacilSesionDemo")
        );
    } catch (error) {
        sesion = null;
    }

    if (!sesion || sesion.rol !== "administrador") {
        window.location.replace("../index.html");
        return;
    }

    document.addEventListener("DOMContentLoaded", function () {

        const nombre = sesion.nombre || "Administrador";

        const iniciales = nombre
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(function (palabra) {
                return palabra.charAt(0).toUpperCase();
            })
            .join("");

        document.getElementById(
            "sidebarNombre"
        ).textContent = nombre;

        document.getElementById(
            "topbarNombre"
        ).textContent = nombre;

        document.getElementById(
            "sidebarAvatar"
        ).textContent = iniciales;

        document.getElementById(
            "topbarAvatar"
        ).textContent = iniciales;

        document.getElementById(
            "logoutButton"
        ).addEventListener("click", function () {

            sessionStorage.removeItem(
                "citafacilSesionDemo"
            );

            window.location.replace("../index.html");
        });

        document.getElementById(
            "adminApp"
        ).hidden = false;

    });

})();
