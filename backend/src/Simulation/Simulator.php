<?php

declare(strict_types=1);

namespace App\Simulation;

use Random\Randomizer;

/**
 * Runs the outbreak day by day:
 *  - Day 0: everyone is healthy.
 *  - Day 1: patient zero is infected.
 *  - Every later day: people infected for `recoveryDays` days recover, then
 *    each contagious person infects at most one healthy neighbour.
 * The run stops early once nobody is infected any more.
 */
final readonly class Simulator
{
    public function __construct(
        private Randomizer $randomizer = new Randomizer(),
    ) {
    }

    public function run(SimulationSettings $settings): SimulationResult
    {
        $world = new World($settings->rows, $settings->columns);
        $patientZero = $settings->patientZero ?? new Position(
            $this->randomizer->getInt(0, $settings->rows - 1),
            $this->randomizer->getInt(0, $settings->columns - 1),
        );

        $days = [$world->snapshot(0)];
        for ($day = 1; $day <= $settings->days; $day++) {
            if ($day === 1) {
                $world->infect($patientZero);
            } else {
                $world->recoverPeople($settings->recoveryDays);
                $world->spreadInfection();
            }
            $world->endDay();

            $snapshot = $world->snapshot($day);
            $days[] = $snapshot;
            if ($snapshot->count(HealthState::Infected) === 0) {
                break;
            }
        }

        return new SimulationResult($settings, $patientZero, $days);
    }
}
