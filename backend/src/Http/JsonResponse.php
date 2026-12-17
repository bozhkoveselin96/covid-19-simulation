<?php

declare(strict_types=1);

namespace App\Http;

use JsonSerializable;

final readonly class JsonResponse
{
    /**
     * @param array<string, mixed>|JsonSerializable $data
     */
    public function __construct(
        public array|JsonSerializable $data,
        public int $status = 200,
    ) {
    }

    public static function error(int $status, string $message): self
    {
        return new self(['message' => $message], $status);
    }

    public function body(): string
    {
        return json_encode($this->data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
    }

    public function send(): void
    {
        $body = $this->body();
        http_response_code($this->status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo $body;
    }
}
