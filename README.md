# CitaFácil

Aplicación web de reservaciones para Estudio Nube. Proyecto SC-502 Ambiente Web Cliente/Servidor, Universidad Fidélitas.

## Instalación local

1. Colocar el repositorio en `C:/xampp/htdocs/CitaFacil`.
2. Iniciar Apache y el servidor MySQL (puerto 3306 por defecto). PHP debe tener habilitadas las extensiones `mysqli` y `mbstring`.
3. En MySQL Workbench ejecutar `basedatos.sql` **solo para una instalación nueva o para reiniciar los datos de prueba**. El script contiene `DROP DATABASE IF EXISTS citafacil` y elimina los datos existentes de esa base. Crea las siete tablas y los datos iniciales.
4. Crear `app/config/config.local.php` con los datos de conexión del servidor local. Ejemplo para una instalación XAMPP sin contraseña:

   ```php
   <?php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   define('DB_NAME', 'citafacil');
   ```

   Ajustar usuario y contraseña a la instalación. El archivo local está excluido de Git. No publicar contraseñas reales. Si se usa otro puerto, ajustar la conexión en `Database.php` según el entorno.
5. Abrir `http://localhost/CitaFacil/public/` (Apache con `mod_rewrite` y uso de `.htaccess` habilitados).

## Usuarios de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@example.com | 1234 |
| Cliente | usuario@example.com | 1234 |

Son cuentas de prueba para ejecución local, no para producción.

## Módulos

- Cliente: registro, autenticación, reserva, consulta, modificación y cancelación de citas, lista de espera, notificaciones y panel.
- Administración: agenda, servicios, clientes, horarios, lista de espera, recordatorios y panel.
- Los recordatorios internos se generan para citas vigentes dentro de las próximas 24 horas al abrir la bandeja o al pulsar el botón de generación del administrador. No existe un proceso automático en segundo plano.
- El envío de correo desde el panel requiere un transporte de correo funcional en PHP y un remitente válido (`CITAFACIL_MAIL_FROM` o `sendmail_from`). Sin configuración, los avisos internos siguen disponibles; el envío real debe probarse por separado.

## Validación

Antes de la defensa, comprobar con ambos roles los flujos de reserva, modificación, cancelación, lista de espera, notificaciones, recordatorios, administración y persistencia en MySQL. Usar una base de pruebas y no datos reales de clientes.
