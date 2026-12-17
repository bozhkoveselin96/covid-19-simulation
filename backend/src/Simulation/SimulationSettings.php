<?php

declare(strict_types=1);

namespace App\Simulation;

use InvalidArgumentException;

final readonly class SimulationSettings
{
    public const int MIN_DAYS = 1;
    public const int MAX_DAYS = 365;
    public const int MIN_GRID_SIZE = 3;
    public const int MAX_GRID_SIZE = 30;
    public const int DEFAULT_GRID_SIZE = 10;
    /** With 1, people would recover before they could infect anyone. */
    public const int MIN_RECOVERY_DAYS = 2;
    public const int MAX_RECOVERY_DAYS = 14;
    public const int DEFAULT_RECOVERY_DAYS = 3;

    /**
     * @param ?Position $patientZero where the first infection appears; null picks a random cell
     */
    public function __construct(
        public int $days,
        public int $rows = self::DEFAULT_GRID_SIZE,
        public int $columns = self::DEFAULT_GRID_SIZE,
        public int $recoveryDays = self::DEFAULT_RECOVERY_DAYS,
        public ?Position $patientZero = null,
    ) {
        self::assertBetween('days', $days, self::MIN_DAYS, self::MAX_DAYS);
        self::assertBetween('rows', $rows, self::MIN_GRID_SIZE, self::MAX_GRID_SIZE);
        self::assertBetween('columns', $columns, self::MIN_GRID_SIZE, self::MAX_GRID_SIZE);
        self::assertBetween('recoveryDays', $recoveryDays, self::MIN_RECOVERY_DAYS, self::MAX_RECOVERY_DAYS);

        if ($patientZero !== null && !$this->isInside($patientZero)) {
            throw new InvalidArgumentException('Patient zero must be inside the grid.');
        }
    }

    public function isInside(Position $position): bool
    {
        return $position->row >= 0 && $position->row < $this->rows
            && $position->column >= 0 && $position->column < $this->columns;
    }

    private static function assertBetween(string $name, int $value, int $min, int $max): void
    {
        if ($value < $min || $value > $max) {
            throw new InvalidArgumentException(sprintf('%s must be between %d and %d, got %d.', $name, $min, $max, $value));
        }
    }
}
