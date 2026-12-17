<?php

declare(strict_types=1);

namespace App\Http;

use App\Simulation\Simulator;
use JsonException;
use Throwable;

final readonly class Kernel
{
    public function __construct(
        private Simulator $simulator = new Simulator(),
    ) {
    }

    public function handle(Request $request): JsonResponse
    {
        try {
            return match ($request->path) {
                '/api/health' => $request->method === 'GET'
                    ? new JsonResponse(['status' => 'ok', 'php' => PHP_VERSION])
                    : JsonResponse::error(405, 'Use GET for this endpoint.'),
                '/api/simulations' => $request->method === 'POST'
                    ? $this->simulate($request)
                    : JsonResponse::error(405, 'Use POST for this endpoint.'),
                default => JsonResponse::error(404, 'Not found.'),
            };
        } catch (ValidationFailed $exception) {
            return new JsonResponse(['message' => $exception->getMessage(), 'errors' => $exception->errors], 422);
        } catch (JsonException) {
            return JsonResponse::error(400, 'The request body must be valid JSON.');
        } catch (Throwable $exception) {
            error_log((string) $exception);

            return JsonResponse::error(500, 'Something went wrong while running the simulation.');
        }
    }

    private function simulate(Request $request): JsonResponse
    {
        $input = json_decode($request->body, true, 8, JSON_THROW_ON_ERROR);
        if (!is_array($input)) {
            throw new ValidationFailed(['body' => 'The request body must be a JSON object.']);
        }

        $settings = new SimulationRequestParser()->parse($input);

        return new JsonResponse($this->simulator->run($settings));
    }
}
