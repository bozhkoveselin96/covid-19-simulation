<?php

declare(strict_types=1);

namespace App\Simulation;

use JsonSerializable;

final readonly class SimulationResult implements JsonSerializable
{
    /**
     * @param non-empty-list<DaySnapshot> $days one snapshot per day, starting at day 0
     */
    public function __construct(
        public SimulationSettings $settings,
        public Position $patientZero,
        public array $days,
    ) {
    }

    /** The last day with infected people, or null if the virus is still spreading. */
    public function endedOnDay(): ?int
    {
        $last = array_last($this->days);

        return $last->day > 0 && $last->count(HealthState::Infected) === 0 ? $last->day : null;
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        $population = $this->settings->rows * $this->settings->columns;
        $peakInfected = 0;
        $peakDay = 0;
        foreach ($this->days as $snapshot) {
            $infected = $snapshot->count(HealthState::Infected);
            if ($infected > $peakInfected) {
                $peakInfected = $infected;
                $peakDay = $snapshot->day;
            }
        }

        return [
            'settings' => [
                'days' => $this->settings->days,
                'rows' => $this->settings->rows,
                'columns' => $this->settings->columns,
                'recoveryDays' => $this->settings->recoveryDays,
                'patientZero' => $this->patientZero,
            ],
            'days' => $this->days,
            'summary' => [
                'population' => $population,
                'totalInfected' => $population - array_last($this->days)->count(HealthState::Healthy),
                'peakInfected' => $peakInfected,
                'peakDay' => $peakDay,
                'endedOnDay' => $this->endedOnDay(),
            ],
        ];
    }
}
