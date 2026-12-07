<?php
class App {
    public function __construct() {
        $url = $this->parseUrl();
        $nombre = $url[0] ?? 'auth';
        $metodo = $url[1] ?? 'index';
        $params = array_slice($url, 2);

        if (!preg_match('/^[a-zA-Z]+$/D', $nombre) ||
            !preg_match('/^[a-zA-Z][a-zA-Z0-9]*$/D', $metodo)) {
            $this->noEncontrado();
            return;
        }

        $clase = ucfirst(strtolower($nombre)) . 'Controller';
        $archivo = __DIR__ . '/../Controllers/' . $clase . '.php';
        if (!is_file($archivo)) {
            $this->noEncontrado();
            return;
        }
        require_once $archivo;
        if (!method_exists($clase, $metodo)) {
            $this->noEncontrado();
            return;
        }
        $accion = new ReflectionMethod($clase, $metodo);
        // Solo las acciones públicas declaradas en el controlador son rutas.
        if (!$accion->isPublic() || $accion->getDeclaringClass()->getName() !== $clase ||
            count($params) < $accion->getNumberOfRequiredParameters() ||
            count($params) > $accion->getNumberOfParameters()) {
            $this->noEncontrado();
            return;
        }
        $controlador = new $clase();
        call_user_func_array([$controlador, $metodo], $params);
    }

    public function parseUrl() {
        $url = trim((string)($_GET['url'] ?? ''), '/');
        return $url === '' ? [] : explode('/', $url);
    }

    private function noEncontrado() {
        http_response_code(404);
        echo 'Página no encontrada.';
    }
}
