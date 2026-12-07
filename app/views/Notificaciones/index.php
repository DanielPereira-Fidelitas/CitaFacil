<?php require_once '../app/views/layouts/panel_header.php'; ?>
<section class="dashboard-welcome">
    <div><p class="dashboard-eyebrow">MI ESPACIO</p><h1>Notificaciones</h1><p>Consultá los avisos de tus citas y solicitudes de espera.</p></div>
</section>
<section class="admin-panel">
    <?php if (array_filter($data['notificaciones'], function($n) { return !(int)$n['leida']; })): ?>
    <form method="post" action="<?= BASE_URL ?>/notificacion/marcarLeidas">
        <input type="hidden" name="token" value="<?= htmlspecialchars($data['token']) ?>">
        <button class="dashboard-primary-btn" type="submit">Marcar todas como leídas</button>
    </form>
    <?php endif; ?>
    <div class="appointments-table-wrapper">
        <table class="appointments-table">
            <thead><tr><th>Mensaje</th><th>Fecha</th><th>Estado</th></tr></thead>
            <tbody>
            <?php foreach ($data['notificaciones'] as $n): ?>
                <tr><td><?= htmlspecialchars($n['mensaje']) ?></td><td><?= htmlspecialchars($n['creada_en']) ?></td><td><span class="status <?= $n['leida'] ? 'status-confirmed' : 'status-pending' ?>"><?= $n['leida'] ? 'Leída' : 'Nueva' ?></span></td></tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
    <?php if (!$data['notificaciones']): ?><p>No tenés notificaciones.</p><?php endif; ?>
</section>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
