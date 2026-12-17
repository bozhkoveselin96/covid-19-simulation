<?php

declare(strict_types=1);

namespace App\Simulation;

/**
 * Neighbour directions, declared in the order an infected person tries them:
 * right first, then up, then left, then down.
 */
enum Direction
{
    case Right;
    case Up;
    case Left;
    case Down;

    public function rowOffset(): int
    {
        return match ($this) {
            self::Up => -1,
            self::Down => 1,
            self::Left, self::Right => 0,
        };
    }

    public function columnOffset(): int
    {
        return match ($this) {
            self::Left => -1,
            self::Right => 1,
            self::Up, self::Down => 0,
        };
    }
}
