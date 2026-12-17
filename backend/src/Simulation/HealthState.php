<?php

declare(strict_types=1);

namespace App\Simulation;

/**
 * The health of one person. The backing value is the one-letter code
 * each person gets in the API's grid rows.
 */
enum HealthState: string
{
    case Healthy = 'h';
    case Infected = 'i';
    case Recovered = 'r';
}
