<?php

declare(strict_types=1);

namespace App\Simulation;

use JsonSerializable;

/** A zero-based cell in the world grid. */
final readonly class Position implements JsonSerializable
{
    public function __construct(
        public int $row,
        public int $column,
    ) {
    }

    public function neighbour(Direction $direction): self
    {
        return new self($this->row + $direction->rowOffset(), $this->column + $direction->columnOffset());
    }

    /** @return array{row: int, column: int} */
    public function jsonSerialize(): array
    {
        return ['row' => $this->row, 'column' => $this->column];
    }
}
