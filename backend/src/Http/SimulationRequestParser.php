<?php

declare(strict_types=1);

namespace App\Http;

use App\Simulation\Position;
use App\Simulation\SimulationSettings as Settings;

/** Turns a decoded JSON request body into SimulationSettings, collecting a message per invalid field. */
final class SimulationRequestParser
{
    /** @var array<string, string> */
    private array $errors = [];

    /**
     * @param array<mixed> $input
     *
     * @throws ValidationFailed
     */
    public function parse(array $input): Settings
    {
        $this->errors = [];

        $days = $this->integer($input, 'days', 'Days', Settings::MIN_DAYS, Settings::MAX_DAYS);
        $rows = $this->integer($input, 'rows', 'Rows', Settings::MIN_GRID_SIZE, Settings::MAX_GRID_SIZE, Settings::DEFAULT_GRID_SIZE);
        $columns = $this->integer($input, 'columns', 'Columns', Settings::MIN_GRID_SIZE, Settings::MAX_GRID_SIZE, Settings::DEFAULT_GRID_SIZE);
        $recoveryDays = $this->integer(
            $input,
            'recoveryDays',
            'Recovery days',
            Settings::MIN_RECOVERY_DAYS,
            Settings::MAX_RECOVERY_DAYS,
            Settings::DEFAULT_RECOVERY_DAYS,
        );
        $patientZero = $this->patientZero($input['patientZero'] ?? null);

        if ($this->errors !== []) {
            throw new ValidationFailed($this->errors);
        }

        $settings = new Settings($days, $rows, $columns, $recoveryDays);
        if ($patientZero !== null && !$settings->isInside($patientZero)) {
            throw new ValidationFailed(['patientZero' => 'Patient zero must be inside the grid.']);
        }

        return new Settings($days, $rows, $columns, $recoveryDays, $patientZero);
    }

    /** @param array<mixed> $input */
    private function integer(array $input, string $field, string $label, int $min, int $max, ?int $default = null): int
    {
        $value = $input[$field] ?? $default;
        if (!is_int($value) || $value < $min || $value > $max) {
            $this->errors[$field] = $value === null
                ? sprintf('%s is required.', $label)
                : sprintf('%s must be a whole number from %d to %d.', $label, $min, $max);

            return $min;
        }

        return $value;
    }

    private function patientZero(mixed $value): ?Position
    {
        if ($value === null) {
            return null;
        }
        if (!is_array($value) || !is_int($value['row'] ?? null) || !is_int($value['column'] ?? null)) {
            $this->errors['patientZero'] = 'Patient zero needs a whole-number row and column.';

            return null;
        }

        return new Position($value['row'], $value['column']);
    }
}
