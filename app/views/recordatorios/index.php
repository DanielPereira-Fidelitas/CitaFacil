<?php require_once '../app/views/layouts/panel_header.php'; ?>
<section class="dashboard-welcome">
    <div><p class="dashboard-eyebrow">ADMINISTRACIÓN</p><h1>Recordatorios de citas</h1><p>Generá avisos para las citas vigentes dentro de las próximas 24 horas.</p></div>
</section>
<section class="dashboard-summary">
    <article class="summary-card"><span class="summary-label">Canal principal</span><strong>Sistema</strong><p>Avisos en la bandeja del cliente.</p></article>
    <article class="summary-card"><span class="summary-label">Anticipación</span><strong>24 h</strong><p>Citas pendientes o confirmadas.</p></article>
    <article class="summary-card"><span class="summary-label">Recordatorios registrados</span><strong><?= count($data['recordatorios']) ?></strong><p>Un aviso interno por cita.</p></article>
</section>
<section class="admin-panel reminders-history">
    <div class="admin-panel-heading"><h2>Seguimiento de recordatorios</h2><p>El cliente también recibe el aviso al abrir su bandeja si tiene una cita próxima. El correo requiere configurar el transporte de PHP.</p></div>
    <?php if ($data['aviso'] !== ''): ?><p role="status"><?= htmlspecialchars($data['aviso']) ?></p><?php endif; ?>
    <form method="post" action="<?= BASE_URL ?>/recordatorio/generar">
        <input type="hidden" name="token" value="<?= htmlspecialchars($data['token']) ?>">
        <button class="dashboard-primary-btn" type="submit">Generar recordatorios</button>
    </form>
    <div class="appointments-table-wrapper">
        <table class="appointments-table reminders-table">
            <thead><tr><th>Cliente</th><th>Servicio</th><th>Fecha y hora</th><th>Canal</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>
            <?php foreach ($data['recordatorios'] as $r): ?>
            <tr>
                <td><?= htmlspecialchars($r['cliente']) ?><br><?= htmlspecialchars($r['email']) ?></td>
                <td><?= htmlspecialchars($r['servicio']) ?></td>
                <td><?= htmlspecialchars($r['fecha'].' '.substr($r['hora'],0,5)) ?></td>
                <td><?= htmlspecialchars(ucfirst($r['canal'])) ?></td>
                <td><?= htmlspecialchars(ucfirst($r['estado'])) ?></td>
                <td><?php if ($r['estado'] !== 'enviado' && in_array($r['estado_cita'], ['pendiente','confirmada'], true)): ?>
                    <form method="post" action="<?= BASE_URL ?>/recordatorio/enviar">
                        <input type="hidden" name="token" value="<?= htmlspecialchars($data['token']) ?>">
                        <input type="hidden" name="id" value="<?= (int)$r['id'] ?>">
                        <button type="submit" class="dashboard-primary-btn">Enviar correo</button>
                    </form>
                <?php else: ?>—<?php endif; ?></td>
            </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
    <?php if (!$data['recordatorios']): ?><p>No hay recordatorios registrados.</p><?php endif; ?>
</section>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
