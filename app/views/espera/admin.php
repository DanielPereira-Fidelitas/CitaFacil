<?php require_once '../app/views/layouts/panel_header.php'; ?>
<section class="dashboard-welcome">
    <div>
        <p class="dashboard-eyebrow">PANEL ADMINISTRATIVO</p>
        <h1>Lista de espera</h1>
        <p>Consultá las solicitudes y avisá al cliente cuando haya disponibilidad.</p>
    </div>
</section>
<section class="waitlist-card">
    <?php if (!empty($data['aviso'])): ?>
        <p role="status" class="form-message <?= $data['aviso']['ok'] ? 'success' : 'error' ?>"><?= htmlspecialchars($data['aviso']['mensaje']) ?></p>
    <?php endif; ?>
    <div class="appointments-table-wrapper">
        <table class="appointments-table waitlist-table">
            <thead><tr>
                <th>Cliente</th><th>Servicio</th><th>Fecha solicitada</th><th>Estado</th><th>Disponibilidad</th><th>Acción</th>
            </tr></thead>
            <tbody>
            <?php foreach ($data['solicitudes'] as $solicitud): ?>
                <tr>
                    <td><?= htmlspecialchars($solicitud['cliente']) ?><br><?= htmlspecialchars($solicitud['email']) ?></td>
                    <td><?= htmlspecialchars($solicitud['servicio']) ?></td>
                    <td><?= htmlspecialchars($solicitud['fecha']) ?></td>
                    <td><span class="status <?= $solicitud['estado'] === 'contactada' ? 'status-confirmed' : 'status-pending' ?>"><?= htmlspecialchars(ucfirst($solicitud['estado'])) ?></span></td>
                    <td><?= $solicitud['estado'] === 'contactada' ? 'Gestionada' : ($solicitud['disponible'] ? 'Hay espacios' : 'Sin espacios') ?></td>
                    <td>
                        <?php if ($solicitud['disponible']): ?>
                            <form method="post" action="<?= BASE_URL ?>/espera/contactar">
                                <input type="hidden" name="token" value="<?= htmlspecialchars($data['token']) ?>">
                                <input type="hidden" name="id" value="<?= (int)$solicitud['id'] ?>">
                                <button class="dashboard-primary-btn" type="submit">Notificar cliente</button>
                            </form>
                        <?php else: ?>—<?php endif; ?>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
    <?php if (empty($data['solicitudes'])): ?>
        <p class="waitlist-empty">No hay solicitudes en lista de espera.</p>
    <?php endif; ?>
</section>
<?php require_once '../app/views/layouts/panel_footer.php'; ?>
