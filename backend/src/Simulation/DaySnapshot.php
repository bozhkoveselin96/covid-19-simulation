<?php

declare(strict_types=1);

namespace App\Simulation;

use JsonSerializable;

/** The state of the whole world at the end of one day. */
final readonly class DaySnapshot implements JsonSerializable
{
    /**
     * @param list<string> $grid one string per row, one HealthState code per person
     */
    public function __construct(
        public int $day,
        public array $grid,
    ) {
    }

    public function count(HealthState $state): int
    {
        return array_sum(array_map(
            static fn (string $row): int => substr_count($row, $state->value),
            $this->grid,
        ));
    }

    /**
     * @return array{day: int, grid: list<string>, counts: array{healthy: int, infected: int, recovered: int}}
     */
    public function jsonSerialize(): array
    {
        return [
            'day' => $this->day,
            'grid' => $this->grid,
            'counts' => [
                'healthy' => $this->count(HealthState::Healthy),
                'infected' => $this->count(HealthState::Infected),
                'recovered' => $this->count(HealthState::Recovered),
            ],
        ];
    }
}
