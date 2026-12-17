<?php

declare(strict_types=1);

namespace App\Http;

final readonly class Request
{
    public function __construct(
        public string $method,
        public string $path,
        public string $body = '',
    ) {
    }

    public static function fromGlobals(): self
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        $uri = $_SERVER['REQUEST_URI'] ?? '/';
        $path = is_string($uri) ? parse_url($uri, PHP_URL_PATH) : null;

        return new self(
            method: is_string($method) ? strtoupper($method) : 'GET',
            path: is_string($path) && $path !== '/' ? rtrim($path, '/') : '/',
            body: (string) file_get_contents('php://input'),
        );
    }
}
