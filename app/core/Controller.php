<?php
class Controller {
    public function model($model) {
        require_once '../app/models/' . $model . '.php';
        return new $model();
    }

    public function view($view, $data = []) {
        if (file_exists('../app/views/' . $view . '.php')) {
            require_once '../app/views/' . $view . '.php';
        } else {
            die("La vista $view no existe.");
        }
    }

    public function redirect($url) {
        header('Location: ' . BASE_URL . $url);
        exit;
    }
    protected function homeUrl() {
    return ($_SESSION['user_rol'] ?? '') === 'administrador' ? '/admin/index' : '/cliente/index';
}

protected function requireLogin() {
    if (!isset($_SESSION['user_id'])) {
        $this->redirect('/auth/index');
    }
}

protected function requireRole($rol) {
    $this->requireLogin();
    if (($_SESSION['user_rol'] ?? '') !== $rol) {
        $_SESSION = [];
        session_destroy();
        $this->redirect('/auth/index');
    }
}
}
