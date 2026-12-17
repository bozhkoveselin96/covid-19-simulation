<?php

declare(strict_types=1);

namespace App\Http;

use RuntimeException;

final class ValidationFailed extends RuntimeException
{
    /**
     * @param array<string, string> $errors messages keyed by request field
     */
    public function __construct(
        public readonly array $errors,
    ) {
        parent::__construct('Some settings are not valid.');
    }
}
