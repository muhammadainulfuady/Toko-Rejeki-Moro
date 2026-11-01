<?php
/**
 * Router Sederhana & Ringan (PHP Native)
 * Toko Rejeki Moro Backend
 */

class Router {
    private $routes = [];

    public function get($path, $handler) {
        $this->addRoute('GET', $path, $handler);
    }

    public function post($path, $handler) {
        $this->addRoute('POST', $path, $handler);
    }

    public function put($path, $handler) {
        $this->addRoute('PUT', $path, $handler);
    }

    public function delete($path, $handler) {
        $this->addRoute('DELETE', $path, $handler);
    }

    private function addRoute($method, $path, $handler) {
        $this->routes[] = [
            'method'  => $method,
            'path'    => rtrim($path, '/'),
            'handler' => $handler
        ];
    }

    public function run() {
        $requestMethod = $_SERVER['REQUEST_METHOD'];
        $requestUri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $requestUri    = rtrim($requestUri, '/');

        // Jika request OPTIONS (CORS preflight), langsung izinkan
        if ($requestMethod === 'OPTIONS') {
            http_response_code(200);
            exit();
        }

        foreach ($this->routes as $route) {
            if ($route['method'] === $requestMethod && $route['path'] === $requestUri) {
                $file = __DIR__ . '/../app/v1/' . $route['handler'];
                if (file_exists($file)) {
                    require $file;
                    return;
                } else {
                    require_once __DIR__ . '/../helpers/response.php';
                    sendResponse('error', 500, "Handler file [{$route['handler']}] tidak ditemukan", null);
                }
            }
        }

        // Jika rute tidak ditemukan
        require_once __DIR__ . '/../helpers/response.php';
        sendResponse('error', 404, "Endpoint [{$requestMethod} {$requestUri}] tidak ditemukan", null);
    }
}
