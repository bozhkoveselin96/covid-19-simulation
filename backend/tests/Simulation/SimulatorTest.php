<?php

declare(strict_types=1);

namespace App\Tests\Simulation;

use App\Simulation\HealthState;
use App\Simulation\Position;
use App\Simulation\SimulationSettings;
use App\Simulation\Simulator;
use App\Simulation\World;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Random\Engine\Mt19937;
use Random\Randomizer;

final class SimulatorTest extends TestCase
{
    public function testFollowsTheSpreadRulesDayByDay(): void
    {
        $result = new Simulator()->run(new SimulationSettings(days: 4, rows: 3, columns: 3, patientZero: new Position(1, 1)));

        $grids = array_map(static fn ($snapshot) => $snapshot->grid, $result->days);

        self::assertSame([
            ['hhh', 'hhh', 'hhh'], // day 0: everyone is healthy
            ['hhh', 'hih', 'hhh'], // day 1: patient zero
            ['hhh', 'hii', 'hhh'], // day 2: infects to the right
            ['hii', 'hii', 'hhh'], // day 3: right is taken, so up; the day-2 case spreads up too
            ['iii', 'hri', 'hhi'], // day 4: patient zero recovers after 3 days
        ], $grids);
    }

    /** @return iterable<string, array{int, int, Position, Position}> */
    public static function spreadDirections(): iterable
    {
        yield 'right first' => [3, 3, new Position(0, 0), new Position(0, 1)];
        yield 'up when right is off the grid' => [3, 3, new Position(2, 2), new Position(1, 2)];
        yield 'left when right and up are off the grid' => [3, 3, new Position(0, 2), new Position(0, 1)];
        yield 'down when everything else is off the grid' => [3, 1, new Position(0, 0), new Position(1, 0)];
    }

    #[DataProvider('spreadDirections')]
    public function testInfectsNeighboursInPriorityOrder(int $rows, int $columns, Position $patientZero, Position $expected): void
    {
        $world = new World($rows, $columns);
        $world->infect($patientZero);
        $world->endDay();

        $world->spreadInfection();

        self::assertSame(HealthState::Infected, $world->personAt($expected)?->state);
        self::assertSame(2, $world->snapshot(2)->count(HealthState::Infected));
    }

    public function testNobodyInfectsOnTheDayTheyCaughtTheVirus(): void
    {
        $world = new World(3, 3);
        $world->infect(new Position(1, 1));

        $world->spreadInfection();

        self::assertSame(1, $world->snapshot(1)->count(HealthState::Infected));
    }

    public function testStopsOnceTheOutbreakIsOver(): void
    {
        $result = new Simulator()->run(new SimulationSettings(days: 365, rows: 5, columns: 5, patientZero: new Position(2, 2)));

        $last = array_last($result->days);
        self::assertLessThan(366, count($result->days));
        self::assertSame(0, $last->count(HealthState::Infected));
        self::assertSame($last->day, $result->endedOnDay());
    }

    public function testReportsNoEndWhileStillSpreading(): void
    {
        $result = new Simulator()->run(new SimulationSettings(days: 3, patientZero: new Position(0, 0)));

        self::assertCount(4, $result->days);
        self::assertNull($result->endedOnDay());
    }

    public function testEveryDayAccountsForTheWholePopulation(): void
    {
        $result = new Simulator()->run(new SimulationSettings(days: 40, rows: 7, columns: 9, recoveryDays: 4));

        foreach ($result->days as $snapshot) {
            $total = array_sum(array_map($snapshot->count(...), HealthState::cases()));
            self::assertSame(63, $total, "day {$snapshot->day}");
        }
    }

    public function testPicksARandomPatientZeroInsideTheGrid(): void
    {
        $simulator = new Simulator(new Randomizer(new Mt19937(42)));
        $settings = new SimulationSettings(days: 1, rows: 4, columns: 6);

        $result = $simulator->run($settings);

        self::assertTrue($settings->isInside($result->patientZero));
        self::assertSame(1, $result->days[1]->count(HealthState::Infected));
    }

    public function testSummarisesTheOutbreak(): void
    {
        $result = new Simulator()->run(new SimulationSettings(days: 4, rows: 3, columns: 3, patientZero: new Position(1, 1)));

        $json = $result->jsonSerialize();

        self::assertSame(
            ['population' => 9, 'totalInfected' => 6, 'peakInfected' => 5, 'peakDay' => 4, 'endedOnDay' => null],
            $json['summary'],
        );
    }
}
