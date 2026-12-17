# The Outbreak

*A daily bulletin from a very small world, where a virus travels one neighbour at a time.*

A grid of residents, one patient zero, and a virus that spreads to one neighbour a day.
Choose the size of the world, how long the run lasts and how long people stay ill, then
read the outbreak day by day, like a newspaper that prints a new edition every morning.

## The story of this project

I wrote the first version in July 2020, early in my career, in the middle of the real pandemic.
It was a small PHP exercise: a 10×10 world, a form asking for the number of days, and a page that
flipped through tables of Font Awesome faces every second and a half. It worked, and I learned a lot
building it, but it showed its age: untyped PHP, Windows-only file paths, state kept in strings like
`"57"` for row 5, column 7, and a UI assembled from HTML strings.

In 2026 I used [Claude](https://claude.com/claude-code) to give it a new life. I worked with Claude to:

- **Keep the rules exactly as they were.** The new engine was checked against my original 2020 code for every
  possible starting cell of the 10×10 world, day by day, and they produce the same outbreak.
- **Rebuild the backend in modern PHP (8.6):** strict types, enums, readonly classes, a small HTTP layer with
  per-field validation, PHPUnit tests and PHPStan at the strictest level.
- **Replace the page with a typed React app:** React 19 and TypeScript 7 on Vite 8.
- **Give it a design of its own.** Instead of a generic dashboard, the page is a printed bulletin: paper, ink,
  one red spot colour, headlines written from each day's numbers, the world drawn as a dot figure, a printer's
  ruler for the timeline and a rubber stamp when the outbreak ends.
- **Package it with Docker Compose,** so the whole thing starts with one command.

The original code is still in the git history, if you'd like to see where it started.

## Run it

You only need Docker.

```bash
docker compose up -d --build
```

Open http://localhost:8090. To use another port: `APP_PORT=9000 docker compose up -d --build`.

Stop it with `docker compose down`.

### Develop the frontend with hot reload

```bash
docker compose --profile dev up -d --build
```

Open http://localhost:5173. Edits under `frontend/src` show up immediately.
After changing PHP code, rebuild the API with `docker compose up -d --build api`.

### Run the backend checks

```bash
docker compose run --rm --build api-check
```

This runs PHPStan and PHPUnit. The frontend type-checks as part of its image build (`npm run build`).

## Rules of contagion

- **Day 0:** everyone is healthy.
- **Day 1:** patient zero falls ill. You choose them by clicking a resident, or they are picked at random.
- **Every later day:**
  1. Residents who have been ill for the recovery time (3 days by default) recover and become immune.
  2. Going row by row, each sick resident infects **one** healthy neighbour, trying right, then up, then left, then down.
  3. Nobody passes the virus on the day they caught it.
- The run stops early once nobody is ill.

## Reading the page

| Symbol | Meaning |
| --- | --- |
| Open circle | Healthy |
| Solid red dot | Infected |
| Blue hatched dot | Recovered and immune |
| Dashed ring | Patient zero |

State is always shown by shape or texture as well as colour, so the page also reads for colour-blind
readers and in black-and-white print. The chart can be switched to a table, and the playback works from
the keyboard: <kbd>Space</kbd> plays or pauses, <kbd>←</kbd> <kbd>→</kbd> turn the page.

## API

`POST /api/simulations`

```json
{ "days": 60, "rows": 10, "columns": 10, "recoveryDays": 3, "patientZero": { "row": 4, "column": 5 } }
```

Only `days` is required: 1–365. `rows` and `columns` can be 3–30 (default 10), and `recoveryDays` 2–14 (default 3).
Leave out `patientZero` for a random start. The response has one entry per day. Each grid row is a string with one
letter per resident: `h` healthy, `i` infected, `r` recovered. Invalid input returns `422` with a message for each field.

`GET /api/health` reports the API status and PHP version.

## Layout

```
backend/
  public/index.php        entry point
  src/Simulation/         the engine: World, Person, Simulator, ...
  src/Http/               routing, request parsing and validation
  tests/                  PHPUnit tests
frontend/
  src/simulation/         API client, types and the daily headlines
  src/components/         the world figure, playback ruler, numbers, epidemic chart
  nginx.conf              serves the app and forwards /api to the backend
docker-compose.yml
```
