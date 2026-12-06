<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GestorMVC - Aplicación Moderna</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= BASE_URL ?>/css/style.css">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body>
    <?php if(isset($_SESSION['user_id'])): ?>
    <nav class="navbar">
        <div class="nav-brand">GestorMVC</div>
        <div class="nav-menu">
            <span class="nav-user">Hola, <?= htmlspecialchars($_SESSION['user_name']) ?></span>
            <a href="<?= BASE_URL ?>/auth/logout" class="btn btn-danger btn-sm">Cerrar Sesión</a>
        </div>
    </nav>
    <?php endif; ?>
    <div class="container">

     <!-- MENÚ LATERAL -->
        <aside class="sidebar">

            <div class="sidebar-header">
                <div class="app-brand">
                    <span class="logo-icon">CF</span>
                    <span class="logo-name">CitaFácil</span>
                </div>
            </div>

            <div class="sidebar-content">

                <p class="sidebar-label">ADMINISTRACIÓN</p>

                <nav class="sidebar-nav"
                     aria-label="Menú administrativo">

                    <a href="admin.html"
                       class="nav-item active"
                       aria-current="page">
                        Inicio
                    </a>

                    <a href="#agenda"
                       class="nav-item">
                        Agenda general
                    </a>

                    <a href="#solicitudes"
                       class="nav-item">
                        Lista de espera
                    </a>

<a href="servicios.html" class="nav-item">
    Servicios
</a>

                <a href="clientes.html" class="nav-item">
                    Clientes
                </a>

<a href="horarios.html" class="nav-item">
    Horarios
</a>

 <a href="recordatorios.html" class="nav-item">
    Recordatorios
</a>

                </nav>
            </div>

            <div class="sidebar-footer">

                <div class="sidebar-account">
                    <span class="account-avatar"
                          id="sidebarAvatar">
                        AP
                    </span>

                    <div class="account-details">
                        <strong id="sidebarNombre">
                            Administrador
                        </strong>
                        <span>Administrador</span>
                    </div>
                </div>

                <button type="button"
                        id="logoutButton"
                        class="logout-button">
                    Cerrar sesión
                </button>

            </div>

        </aside>