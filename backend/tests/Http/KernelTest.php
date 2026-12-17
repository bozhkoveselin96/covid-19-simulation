<?php

declare(strict_types=1);

namespace App\Tests\Http;

use App\Http\Kernel;
use App\Http\Request;
use PHPUnit\Framework\TestCase;

final class KernelTest extends TestCase
{
    public function testReportsHealth(): void
    {
        $response = new Kernel()->handle(new Request('GET', '/api/health'));

        self::assertSame(200, $response->status);
        self::assertSame('ok', self::decode($response->body())['status']);
    }

    public function testRunsASimulation(): void
    {
        $body = '{"days": 5, "rows": 4, "columns": 5, "recoveryDays": 3, "patientZero": {"row": 0, "column": 0}}';

        $response = new Kernel()->handle(new Request('POST', '/api/simulations', $body));

        self::assertSame(200, $response->status);
        $json = self::decode($response->body());
        self::assertSame(['row' => 0, 'column' => 0], self::at($json, 'settings', 'patientZero'));
        self::assertCount(6, self::list($json, 'days'));
        self::assertSame(['hhhhh', 'hhhhh', 'hhhhh', 'hhhhh'], self::at($json, 'days', 0, 'grid'));
        self::assertSame(['healthy' => 19, 'infected' => 1, 'recovered' => 0], self::at($json, 'days', 1, 'counts'));
    }

    public function testFillsInDefaultsAndARandomPatientZero(): void
    {
        $response = new Kernel()->handle(new Request('POST', '/api/simulations', '{"days": 2}'));

        $json = self::decode($response->body());
        self::assertSame(200, $response->status);
        self::assertSame(10, self::at($json, 'settings', 'rows'));
        self::assertSame(3, self::at($json, 'settings', 'recoveryDays'));
        self::assertIsInt(self::at($json, 'settings', 'patientZero', 'row'));
    }

    public function testRejectsInvalidSettingsField(): void
    {
        $body = '{"rows": 2, "columns": "ten", "recoveryDays": 99}';

        $response = new Kernel()->handle(new Request('POST', '/api/simulations', $body));

        self::assertSame(422, $response->status);
        self::assertSame(
            ['days', 'rows', 'columns', 'recoveryDays'],
            array_keys(self::list(self::decode($response->body()), 'errors')),
        );
    }

    public function testRejectsPatientZeroOutsideTheGrid(): void
    {
        $body = '{"days": 5, "rows": 4, "columns": 4, "patientZero": {"row": 4, "column": 0}}';

        $response = new Kernel()->handle(new Request('POST', '/api/simulations', $body));

        self::assertSame(422, $response->status);
        self::assertArrayHasKey('patientZero', self::list(self::decode($response->body()), 'errors'));
    }

    public function testRejectsMalformedJson(): void
    {
        self::assertSame(400, new Kernel()->handle(new Request('POST', '/api/simulations', '{days:'))->status);
        self::assertSame(422, new Kernel()->handle(new Request('POST', '/api/simulations', '"days"'))->status);
    }

    public function testRejectsUnknownRoutesAndMethods(): void
    {
        self::assertSame(404, new Kernel()->handle(new Request('GET', '/api/nope'))->status);
        self::assertSame(405, new Kernel()->handle(new Request('GET', '/api/simulations'))->status);
    }

    /** @param array<mixed> $data */
    private static function at(array $data, string|int ...$path): mixed
    {
        $value = $data;
        foreach ($path as $key) {
            self::assertIsArray($value);
            self::assertArrayHasKey($key, $value);
            $value = $value[$key];
        }

        return $value;
    }

    /**
     * @param array<mixed> $data
     *
     * @return array<mixed>
     */
    private static function list(array $data, string|int ...$path): array
    {
        $value = self::at($data, ...$path);
        self::assertIsArray($value);

        return $value;
    }

    /** @return array<string, mixed> */
    private static function decode(string $json): array
    {
        $data = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        self::assertIsArray($data);

        /** @var array<string, mixed> $data */
        return $data;
    }
}
