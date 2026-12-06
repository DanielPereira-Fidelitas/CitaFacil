<?php
$data['titulo'] = 'Crear cuenta';
$old = $data['old'] ?? [];
require_once '../app/views/layouts/auth_header.php';
?>

        <section class="login-card register-card">

            <div class="login-header">

                <div class="logo">
                    <span class="logo-icon">CF</span>
                    <span class="logo-name">CitaFácil</span>
                </div>

                <h1>Crear cuenta</h1>

                <p>
                    Completá tus datos para registrarte
                    y comenzar a gestionar tus citas.
                </p>

            </div>

            <form action="<?= BASE_URL ?>/auth/registro" method="post">

                <div class="form-group">
                    <label for="nombre">Nombre completo</label>
                    <input type="text" id="nombre" name="nombre"
                           placeholder="Ingresá tu nombre completo"
                           autocomplete="name" maxlength="100" required
                           value="<?= htmlspecialchars($old['nombre'] ?? '') ?>">
                </div>

                <div class="form-group">
                    <label for="correoRegistro">Correo electrónico</label>
                    <input type="email" id="correoRegistro" name="correo"
                           placeholder="correo@ejemplo.com"
                           autocomplete="email" maxlength="150" required
                           value="<?= htmlspecialchars($old['correo'] ?? '') ?>">
                </div>

                <div class="form-group">
                    <label for="contrasenaRegistro">Contraseña</label>
                    <input type="password" id="contrasenaRegistro" name="contrasena"
                           placeholder="Mínimo 8 caracteres"
                           autocomplete="new-password" minlength="8" required>
                </div>

                <div class="form-group">
                    <label for="confirmarContrasena">Confirmar contraseña</label>
                    <input type="password" id="confirmarContrasena" name="confirmarContrasena"
                           placeholder="Repetí tu contraseña"
                           autocomplete="new-password" minlength="8" required>
                </div>

                <?php if (!empty($data['error'])): ?>
                    <p class="form-message error" role="status"><?= htmlspecialchars($data['error']) ?></p>
                <?php else: ?>
                    <p class="form-message" role="status"></p>
                <?php endif; ?>

                <button type="submit" class="btn-login">Crear cuenta</button>

            </form>

            <div class="register-section">
                <p>
                    ¿Ya tenés una cuenta?
                    <a href="<?= BASE_URL ?>/auth/index">Iniciar sesión</a>
                </p>
            </div>

        </section>

<?php require_once '../app/views/layouts/auth_footer.php'; ?>
