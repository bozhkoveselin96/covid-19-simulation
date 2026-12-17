<?php

declare(strict_types=1);

namespace App\Simulation;

use Generator;
use InvalidArgumentException;
use OutOfRangeException;

/** A rectangular grid with one person in every cell. */
final class World
{
    /** @var list<list<Person>> rows of people, top to bottom, left to right */
    private readonly array $people;

    public function __construct(
        public readonly int $rows,
        public readonly int $columns,
    ) {
        if ($rows < 1 || $columns < 1) {
            throw new InvalidArgumentException('A world needs at least one row and one column.');
        }

        $grid = [];
        for ($row = 0; $row < $rows; $row++) {
            $people = [];
            for ($column = 0; $column < $columns; $column++) {
                $people[] = new Person();
            }
            $grid[] = $people;
        }
        $this->people = $grid;
    }

    public function personAt(Position $position): ?Person
    {
        return $this->people[$position->row][$position->column] ?? null;
    }

    public function infect(Position $position): void
    {
        $person = $this->personAt($position)
            ?? throw new OutOfRangeException(sprintf('No one lives at row %d, column %d.', $position->row, $position->column));
        $person->infect();
    }

    public function recoverPeople(int $recoveryDays): void
    {
        foreach ($this->everyone() as $person) {
            $person->recoverIfDue($recoveryDays);
        }
    }

    /**
     * Scanning row by row, each contagious person infects the first healthy
     * neighbour in Direction order. People infected during this scan are not
     * contagious yet, so the virus moves at most one step per day.
     */
    public function spreadInfection(): void
    {
        foreach ($this->everyone() as $position => $person) {
            if (!$person->isContagious) {
                continue;
            }
            foreach (Direction::cases() as $direction) {
                $neighbour = $this->personAt($position->neighbour($direction));
                if ($neighbour?->state === HealthState::Healthy) {
                    $neighbour->infect();
                    break;
                }
            }
        }
    }

    public function endDay(): void
    {
        foreach ($this->everyone() as $person) {
            $person->endDay();
        }
    }

    public function snapshot(int $day): DaySnapshot
    {
        $grid = array_map(
            static fn (array $row): string => implode('', array_map(
                static fn (Person $person): string => $person->state->value,
                $row,
            )),
            $this->people,
        );

        return new DaySnapshot($day, $grid);
    }

    /** @return Generator<Position, Person> every person, row by row */
    private function everyone(): Generator
    {
        foreach ($this->people as $row => $people) {
            foreach ($people as $column => $person) {
                yield new Position($row, $column) => $person;
            }
        }
    }
}
