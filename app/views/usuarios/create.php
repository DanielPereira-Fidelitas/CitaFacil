<?php require_once '../app/views/layouts/header.php'; ?>

<div class="form-wrapper mt-4">
    <div class="glass-card max-w-md mx-auto">
        <h2 class="mb-4">Crear Nuevo Usuario</h2>
        <?php if(isset($data['error'])): ?>
            <div class="alert alert-danger"><?= $data['error'] ?></div>
        <?php endif; ?>
        
        <form action="<?= BASE_URL ?>/user/create" method="POST">
            <div class="form-group mb-3">
                <label>Nombre</label>
                <input type="text" name="name" class="form-control" required placeholder="Ej: Juan Pérez">
            </div>
            <div class="form-group mb-3">
                <label>Email</label>
                <input type="email" name="email" class="form-control" required placeholder="juan@ejemplo.com">
            </div>
            <div class="form-group mb-4">
                <label>Contraseña</label>
                <input type="password" name="password" class="form-control" required placeholder="Mínimo 6 caracteres">
            </div>
            <div class="d-flex justify-content-between">
                <a href="<?= BASE_URL ?>/user/index" class="btn btn-secondary">Cancelar</a>
                <button type="submit" class="btn btn-primary">Guardar Usuario</button>
            </div>
        </form>
    </div>
</div>

<?php require_once '../app/views/layouts/footer.php'; ?>
