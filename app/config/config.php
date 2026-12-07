<?php
// Las credenciales de cada equipo se definen en config.local.php (no se sube a Git).
$local = __DIR__ . '/config.local.php';
if (is_file($local)) {
    require_once $local;
}
if (!defined('DB_HOST')) define('DB_HOST', 'localhost');
if (!defined('DB_USER')) define('DB_USER', 'root');
if (!defined('DB_PASS')) define('DB_PASS', '');
if (!defined('DB_NAME')) define('DB_NAME', 'citafacil');

// Configuración de la URL base.
if (!defined('BASE_URL')) {
    $protocol = ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') == 443) ? 'https://' : 'http://';
    $domainName = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $path = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php'), '/\\');
    define('BASE_URL', $protocol . $domainName . $path);
}
