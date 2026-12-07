<?php
// Layout común del panel. Reemplaza el menú lateral que estaba repetido
// en cada .html y los IDs que llenaba cliente.js / admin.js.
$rol    = $_SESSION['user_rol'];
$nombre = $_SESSION['user_name'];
$active = $data['active'] ?? '';

$iniciales = '';
foreach (array_slice(preg_split('/\s+/', trim($nombre)), 0, 2) as $palabra) {
    $iniciales .= mb_strtoupper(mb_substr($palabra, 0, 1));
}

if ($rol === 'administrador') {
    $etiqueta = 'ADMINISTRACIÓN';
    $menu = [
        ['dashboard',     'Inicio',          '/admin/index'],
        ['agenda',        'Agenda general',  '/admin/index#agenda'],
        ['solicitudes',   'Lista de espera', '/espera/index'],
        ['servicios',     'Servicios',       '/servicio/index'],
        ['clientes',      'Clientes',        '/user/index'],
        ['horarios',      'Horarios',        '/horario/index'],
        ['recordatorios', 'Recordatorios',   '/recordatorio/index'],
    ];
} else {
    $etiqueta = 'MI ESPACIO';
    $menu = [
        ['dashboard', 'Inicio',          '/cliente/index'],
        ['reservar',  'Reservar cita',   '/reserva/index'],
        ['mis-citas', 'Mis citas',       '/cita/index'],
        ['espera',    'Lista de espera', '/espera/index'],
        ['notificaciones', 'Notificaciones', '/notificacion/index'],
    ];
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CitaFácil</title>
    <link rel="stylesheet" href="<?= BASE_URL ?>/css/styles.css">
    <script>const BASE_URL = "<?= BASE_URL ?>";</script>
</head>

<body class="app-page">

    <div class="app-shell">

        <!-- MENÚ LATERAL -->
        <aside class="sidebar">

            <div class="sidebar-header">
                <div class="app-brand">
                    <span class="logo-icon">CF</span>
                    <span class="logo-name">CitaFácil</span>
                </div>
            </div>

            <div class="sidebar-content">

                <p class="sidebar-label"><?= $etiqueta ?></p>

                <nav class="sidebar-nav" aria-label="Menú principal">
                    <?php foreach ($menu as $item): ?>
                        <a href="<?= BASE_URL . $item[2] ?>"
                           class="nav-item<?= $item[0] === $active ? ' active' : '' ?>"
                           <?= $item[0] === $active ? 'aria-current="page"' : '' ?>>
                            <?= $item[1] ?>
                        </a>
                    <?php endforeach; ?>
                </nav>

            </div>

            <div class="sidebar-footer">

                <div class="sidebar-account">
                    <span class="account-avatar"><?= htmlspecialchars($iniciales) ?></span>

                    <div class="account-details">
                        <strong><?= htmlspecialchars($nombre) ?></strong>
                        <span><?= $rol === 'administrador' ? 'Administrador' : 'Cliente' ?></span>
                    </div>
                </div>

                <a href="<?= BASE_URL ?>/auth/logout"
                   class="logout-button"
                   style="display:flex;align-items:center;justify-content:center;">
                    Cerrar sesión
                </a>

            </div>

        </aside>


        <!-- ÁREA PRINCIPAL -->
        <main class="dashboard-main">

            <header class="dashboard-topbar">

                <div class="topbar-business">
                    <span class="business-indicator"></span>
                    <span>Estudio Nube</span>
                </div>

                <div class="topbar-user">
                    <span class="topbar-avatar"><?= htmlspecialchars($iniciales) ?></span>
                    <span><?= htmlspecialchars($nombre) ?></span>
                </div>

            </header>

            <div class="dashboard-content">
