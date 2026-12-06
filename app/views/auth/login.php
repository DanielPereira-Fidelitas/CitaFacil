<?php
$data['titulo'] = 'Iniciar sesión';
require_once '../app/views/layouts/auth_header.php';
?>

        <section class="login-card">

            <div class="login-header">

                <div class="logo">
                    <span class="logo-icon">CF</span>
                    <span class="logo-name">CitaFácil</span>
                </div>

                <h1>Iniciar sesión</h1>

                <p>Ingresá tus datos para administrar tus citas.</p>

            </div>

            <form action="<?= BASE_URL ?>/auth/login" method="post">

                <div class="form-group">
                    <label for="email">Correo electrónico</label>
                    <input type="email" id="email" name="email"
                           placeholder="correo@ejemplo.com"
                           autocomplete="email" maxlength="150" required
                           value="<?= htmlspecialchars($data['old_email'] ?? '') ?>">
                </div>

                <div class="form-group">
                    <label for="password">Contraseña</label>
                    <input type="password" id="password" name="password"
                           placeholder="Tu contraseña"
                           autocomplete="current-password" required>
                </div>

                <?php if (!empty($data['error'])): ?>
                    <p class="form-message error" role="status"><?= htmlspecialchars($data['error']) ?></p>
                <?php elseif (!empty($data['success'])): ?>
                    <p class="form-message success" role="status"><?= htmlspecialchars($data['success']) ?></p>
                <?php else: ?>
                    <p class="form-message" role="status"></p>
                <?php endif; ?>

                <button type="submit" class="btn-login">Ingresar</button>

            </form>

            <div class="register-section">
                <p>
                    ¿No tenés una cuenta?
                    <a href="<?= BASE_URL ?>/auth/registro">Crear cuenta</a>
                </p>
            </div>

        </section>

<?php require_once '../app/views/layouts/auth_footer.php'; ?>
