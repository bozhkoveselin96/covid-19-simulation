<?php

declare(strict_types=1);

namespace App\Simulation;

final class Person
{
    public private(set) HealthState $state = HealthState::Healthy;

    /** Days since infection: 0 on the day the person caught the virus. */
    public private(set) int $daysInfected = 0;

    /** Infected people can pass the virus on from the day after they caught it. */
    public bool $isContagious {
        get => $this->state === HealthState::Infected && $this->daysInfected > 0;
    }

    public function infect(): void
    {
        $this->state = HealthState::Infected;
        $this->daysInfected = 0;
    }

    public function recoverIfDue(int $recoveryDays): void
    {
        if ($this->state === HealthState::Infected && $this->daysInfected >= $recoveryDays) {
            $this->state = HealthState::Recovered;
        }
    }

    public function endDay(): void
    {
        if ($this->state === HealthState::Infected) {
            $this->daysInfected++;
        }
    }
}
