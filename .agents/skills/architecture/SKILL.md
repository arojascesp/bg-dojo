---
name: dojo-architecture
description: "Use this skill at the START of every task in this project, before writing any code or file. It describes the domain, the module map, the folder structure, the development order, and the cross-module contracts for the dojo class management backend. Triggers include: any request to create a new file, implement a feature, add an endpoint, create a use case, write a migration, scaffold a module, or continue development from where it was left off. Also use when asked 'what should I build next', 'where does this code go', 'how do modules communicate', or 'what is still pending'. Combine this skill with the nodejs-ts-express-mysql2 skill for all implementation tasks."
---

# Dojo — architecture & development guide

## What this project is

A backend REST API for managing martial arts classes in a dojo. Members can browse available sessions, enroll in them, and cancel their attendance. Admins create and manage classes, assign instructors, control capacity, and handle special events like seminars or symposiums.

---

## Domain glossary

Understanding these terms is required before touching any file.

| Term | Meaning |
|------|---------|
| `Discipline` | A martial art taught at the dojo (e.g. Jiu-Jitsu, Muay Thai, Judo) |
| `Class` | A template: discipline + instructor + capacity + optional recurrence rule. Not a concrete event in time. |
| `RecurrenceRule` | Attached to a `Class`. Defines how sessions repeat: frequency, days of week, start/end date. |
| `ClassSession` | A concrete occurrence of a `Class` at a specific date and time. This is what users enroll in. |
| `Enrollment` | A confirmed reservation of a user in a `ClassSession`. Has a status lifecycle. |
| `Waitlist` | An ordered queue of users waiting for a spot in a full `ClassSession`. |
| `MembershipTier` | A membership level with a numeric `level` field (1 = basic, 2 = standard, 3 = premium, etc.). |
| `User` | A member, instructor, or admin. Can have `is_abstract = true` for guest tracking in special events. |
| `SpecialEvent` | A one-off event (symposium, seminar, workshop) with its own participant list. Separate from `Class`/`ClassSession`. |
| `SpecialEventParticipant` | Links a `User` (or abstract guest) to a `SpecialEvent`. |

---

## Architecture pattern

**Modular monolith with hexagonal inspiration.**

Each module (`users`, `classes`, `sessions`, `enrollments`, `events`, `disciplines`) is a self-contained vertical slice with three internal layers:

```
domain/          ← entities, repository interfaces, errors, types
                   ZERO external imports — no mysql2, no express, no zod
application/     ← use cases + service + DTOs
                   imports from domain/ only
infrastructure/  ← persistence (mysql2) + HTTP (express) + jobs
                   imports from application/ and domain/
```

The dependency rule is strict and one-directional:

```
infrastructure → application → domain
```

`shared/` provides cross-cutting building blocks (base entity, DB pool, JWT middleware, error handler). Modules import from `shared/`. `shared/` NEVER imports from modules.

---

## Module map

Six business modules + one shared kernel:

```
src/
├── modules/
│   ├── users/           ← members, instructors, admins; membership tiers
│   ├── disciplines/     ← martial arts catalogue
│   ├── classes/         ← class templates + recurrence rules
│   ├── sessions/        ← concrete class occurrences in time
│   ├── enrollments/     ← enrollment + waitlist logic
│   └── events/          ← special events (seminars, symposiums)
├── shared/
│   ├── domain/          ← BaseEntity, IBaseRepository, Result<T>, pagination
│   └── infrastructure/
│       ├── database/    ← mysql2 pool singleton
│       ├── auth/        ← JWT middleware, roles guard
│       ├── http/        ← error handler, request logger, validate middleware
│       └── notifications/ ← INotificationService port + email adapter
├── config/
│   └── env.ts           ← zod-validated env vars, exits if invalid
├── app.ts               ← Express app factory, mounts all routers
└── server.ts            ← bootstrap: DB ping, app.listen, graceful shutdown
```

### Internal layout of every module (use this as the template)

```
{module}/
├── domain/
│   ├── {entity}.entity.ts
│   ├── {entity}.repository.ts       ← interface only (port)
│   ├── {entity}.errors.ts
│   └── {entity}.types.ts            ← enums for this module
├── application/
│   ├── use-cases/
│   │   ├── {verb}-{noun}.usecase.ts
│   │   └── ...
│   ├── {module}.service.ts          ← façade called by controller
│   └── {module}.dto.ts              ← plain TS interfaces, no classes
└── infrastructure/
    ├── persistence/
    │   ├── {entity}.repository.impl.ts
    │   └── {entity}.mapper.ts
    ├── http/
    │   ├── {module}.router.ts       ← wires DI + mounts controller
    │   ├── {module}.controller.ts   ← parse → delegate → respond
    │   └── {module}.schema.ts       ← zod schemas for HTTP input
    └── jobs/                        ← cron jobs if needed (classes module only)
        └── session-generator.job.ts
```

---

## Data models and key fields

### Users

```sql
users (
  id            CHAR(36) PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  name          VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('ADMIN','INSTRUCTOR','MEMBER') NOT NULL DEFAULT 'MEMBER',
  membership_tier_id CHAR(36) REFERENCES membership_tiers(id),
  is_abstract   TINYINT(1) NOT NULL DEFAULT 0,  -- guest users for special events
  status        ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at    DATETIME NOT NULL DEFAULT NOW(),
  updated_at    DATETIME NOT NULL DEFAULT NOW()
)

membership_tiers (
  id          CHAR(36) PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  level       INT NOT NULL,             -- numeric hierarchy for comparisons
  description TEXT
)
```

### Disciplines

```sql
disciplines (
  id          CHAR(36) PRIMARY KEY,
  name        VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT NOW(),
  updated_at  DATETIME NOT NULL DEFAULT NOW()
)
```

### Classes & recurrence

```sql
classes (
  id                    CHAR(36) PRIMARY KEY,
  title                 VARCHAR(255) NOT NULL,
  discipline_id         CHAR(36) NOT NULL REFERENCES disciplines(id),
  instructor_id         CHAR(36) NOT NULL REFERENCES users(id),
  capacity              INT NOT NULL,
  min_membership_tier_id CHAR(36) REFERENCES membership_tiers(id),  -- NULL = no restriction
  class_type            ENUM('REGULAR','SPECIAL_EVENT','SEMINAR','WORKSHOP') NOT NULL DEFAULT 'REGULAR',
  is_active             TINYINT(1) NOT NULL DEFAULT 1,
  location              VARCHAR(255),
  notes                 TEXT,
  created_by            CHAR(36) NOT NULL REFERENCES users(id),
  created_at            DATETIME NOT NULL DEFAULT NOW(),
  updated_at            DATETIME NOT NULL DEFAULT NOW()
)

recurrence_rules (
  id            CHAR(36) PRIMARY KEY,
  class_id      CHAR(36) NOT NULL UNIQUE REFERENCES classes(id),
  frequency     ENUM('DAILY','WEEKLY','BIWEEKLY','MONTHLY') NOT NULL,
  days_of_week  JSON NOT NULL,   -- e.g. ["MON","WED","FRI"]
  start_date    DATE NOT NULL,
  end_date      DATE,
  created_at    DATETIME NOT NULL DEFAULT NOW()
)
```

### Sessions

```sql
class_sessions (
  id                  CHAR(36) PRIMARY KEY,
  class_id            CHAR(36) NOT NULL REFERENCES classes(id),
  starts_at           DATETIME NOT NULL,
  duration_minutes    INT NOT NULL,
  status              ENUM('SCHEDULED','IN_PROGRESS','COMPLETED','CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
  override_capacity   INT,            -- NULL = use class.capacity
  override_instructor_id CHAR(36) REFERENCES users(id),  -- NULL = use class.instructor_id
  created_at          DATETIME NOT NULL DEFAULT NOW(),
  updated_at          DATETIME NOT NULL DEFAULT NOW()
)
```

### Enrollments & waitlist

```sql
enrollments (
  id           CHAR(36) PRIMARY KEY,
  session_id   CHAR(36) NOT NULL REFERENCES class_sessions(id),
  user_id      CHAR(36) NOT NULL REFERENCES users(id),
  status       ENUM('CONFIRMED','CANCELLED','NO_SHOW','ATTENDED') NOT NULL DEFAULT 'CONFIRMED',
  enrolled_at  DATETIME NOT NULL DEFAULT NOW(),
  cancelled_at DATETIME,
  created_at   DATETIME NOT NULL DEFAULT NOW(),
  updated_at   DATETIME NOT NULL DEFAULT NOW(),
  UNIQUE KEY uq_session_user (session_id, user_id)
)

waitlist (
  id          CHAR(36) PRIMARY KEY,
  session_id  CHAR(36) NOT NULL REFERENCES class_sessions(id),
  user_id     CHAR(36) NOT NULL REFERENCES users(id),
  position    INT NOT NULL,
  joined_at   DATETIME NOT NULL DEFAULT NOW(),
  UNIQUE KEY uq_waitlist_session_user (session_id, user_id)
)
```

### Special events

```sql
special_events (
  id               CHAR(36) PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  type             ENUM('SYMPOSIUM','SEMINAR','WORKSHOP') NOT NULL,
  description      TEXT,
  capacity         INT NOT NULL,
  starts_at        DATETIME NOT NULL,
  ends_at          DATETIME,
  allows_external  TINYINT(1) NOT NULL DEFAULT 0,  -- can have abstract/guest users
  organizer_id     CHAR(36) NOT NULL REFERENCES users(id),
  status           ENUM('SCHEDULED','COMPLETED','CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
  created_at       DATETIME NOT NULL DEFAULT NOW(),
  updated_at       DATETIME NOT NULL DEFAULT NOW()
)

special_event_participants (
  id           CHAR(36) PRIMARY KEY,
  event_id     CHAR(36) NOT NULL REFERENCES special_events(id),
  user_id      CHAR(36) REFERENCES users(id),      -- NULL for external guests
  guest_name   VARCHAR(255),                        -- for external guests
  guest_email  VARCHAR(255),
  status       ENUM('REGISTERED','ATTENDED','CANCELLED') NOT NULL DEFAULT 'REGISTERED',
  registered_at DATETIME NOT NULL DEFAULT NOW(),
  updated_at   DATETIME NOT NULL DEFAULT NOW()
)
```

---

## Cross-module contracts

Modules communicate by importing **domain types only** from other modules — never repository implementations, never services. This is the allowed import graph:

```
enrollments → sessions  (reads ClassSession to check capacity, status, min tier)
enrollments → users     (reads User to check membership level)
classes     → disciplines (reads Discipline to validate discipline_id)
classes     → users     (reads User to validate instructor_id)
sessions    → classes   (reads Class to inherit capacity and instructor defaults)
events      → users     (reads User for organizer + participant lookup)
```

**Forbidden cross-module imports:**
- Never import a `*.repository.impl.ts` from another module
- Never import a `*.service.ts` from another module
- Never import a `*.controller.ts` from another module

If module A needs data from module B, module A's use case receives module B's **repository interface** via constructor injection.

---

## API route map

All routes are prefixed with `/api/v1`.

### Auth
```
POST   /auth/login          → returns JWT
POST   /auth/refresh        → refreshes token
```

### Users
```
GET    /users               [ADMIN] list all users
POST   /users               [ADMIN] create user
GET    /users/:id           [ADMIN | self] get user
PATCH  /users/:id           [ADMIN | self] update user
GET    /users/:id/schedule  [AUTH] user's enrolled sessions
```

### Disciplines
```
GET    /disciplines         [PUBLIC] list active disciplines
POST   /disciplines         [ADMIN] create discipline
PATCH  /disciplines/:id     [ADMIN] update / toggle active
```

### Classes
```
GET    /classes             [AUTH] list classes (filter: discipline, instructor, active)
POST   /classes             [ADMIN] create class
GET    /classes/:id         [AUTH] get class detail
PATCH  /classes/:id         [ADMIN] update class
PATCH  /classes/:id/status  [ADMIN] enable / disable
POST   /classes/:id/sessions [ADMIN] manually create a session
```

### Sessions
```
GET    /sessions            [AUTH] list sessions by date range (?from=&to=)
GET    /sessions/:id        [AUTH] session detail + enrolled count + availability
PATCH  /sessions/:id        [ADMIN] override capacity / instructor / status
DELETE /sessions/:id        [ADMIN] cancel session
```

### Enrollments
```
POST   /enrollments                  [MEMBER] enroll in a session
GET    /enrollments/me               [MEMBER] my active enrollments
DELETE /enrollments/:id              [MEMBER] cancel my enrollment
POST   /enrollments/:id/attend       [ADMIN | INSTRUCTOR] mark attendance
GET    /sessions/:id/enrollments     [ADMIN | INSTRUCTOR] list session enrollments
POST   /sessions/:id/enrollments     [ADMIN] admin-assign user to session
```

### Special events
```
GET    /events              [AUTH] list events
POST   /events              [ADMIN] create event
GET    /events/:id          [AUTH] event detail + participants
PATCH  /events/:id          [ADMIN] update / cancel event
POST   /events/:id/register [AUTH] register as participant
POST   /events/:id/guests   [ADMIN] register external guest (abstract user)
DELETE /events/:id/participants/:participantId  [ADMIN | self] cancel participation
```

---

## Key business rules — enforced in domain/use-case layer

These must be validated in the use case, never in the controller:

**Enrollment:**
- User's `membership_tier.level` must be ≥ `session.class.min_membership_tier.level` (if set).
- Session status must be `SCHEDULED` to accept new enrollments.
- A user cannot have two active (non-cancelled) enrollments in the same session.
- When capacity is full, the user is added to the waitlist with an incremented `position`.
- When an enrollment is cancelled, promote the first waitlist entry automatically (in a transaction).

**Sessions:**
- `override_capacity` cannot exceed the parent `class.capacity` × 2 (arbitrary safety cap — adjust if needed).
- A cancelled session (`status = CANCELLED`) must cascade-cancel all its `CONFIRMED` enrollments.
- Session `starts_at` must be in the future when creating or scheduling.

**Classes:**
- A class can only be disabled (`is_active = false`) if it has no `SCHEDULED` sessions in the future.
- `instructor_id` must be a `User` with `role = INSTRUCTOR` or `ADMIN`.
- `RecurrenceRule` is optional. If absent, the class has no automatic session generation.

**Special events:**
- `guest_name` is required when `user_id` is null (external guest).
- `allows_external` must be `true` to accept participants with `user_id = null`.
- Capacity check applies the same way as sessions.

---

## Session generation job

Located at `src/modules/classes/infrastructure/jobs/session-generator.job.ts`.

**Purpose:** expands `RecurrenceRule` records into concrete `ClassSession` rows for the next N days (default: 60). This runs on a schedule (e.g. daily cron) so that `GET /sessions?from=&to=` is always a simple DB query — never a runtime rule expansion.

**Logic:**
1. Load all active classes that have a `RecurrenceRule`.
2. For each rule, compute the dates in `[today + 1, today + 60]` that match `frequency` + `days_of_week`.
3. For each date, check if a session already exists for that `class_id` + `starts_at`. If not, insert it.
4. Do not touch sessions that already exist (idempotent).

---

## Development order — what to build next

Follow this sequence. Each phase builds on the previous one. Do not jump phases.

### Phase 1 — foundation (do this first)
- [ ] `src/config/env.ts` — env validation with zod
- [ ] `src/shared/domain/base.entity.ts` — BaseEntity class
- [ ] `src/shared/domain/result.ts` — Result<T, E> type
- [ ] `src/shared/domain/pagination.ts` — PaginatedResult type
- [ ] `src/shared/infrastructure/database/db.client.ts` — mysql2 pool
- [ ] `src/shared/infrastructure/database/withTransaction.ts` — transaction helper
- [ ] `src/shared/infrastructure/http/error.handler.ts`
- [ ] `src/shared/infrastructure/http/request-logger.ts`
- [ ] `src/shared/infrastructure/http/validate.middleware.ts`
- [ ] `src/shared/infrastructure/auth/jwt.middleware.ts`
- [ ] `src/shared/infrastructure/auth/roles.guard.ts`
- [ ] `src/app.ts` + `src/server.ts`
- [ ] Initial DB migrations: all tables from the data model above

### Phase 2 — users & disciplines (no cross-module deps)
- [ ] `disciplines` module — full vertical slice (domain → application → infrastructure)
- [ ] `users` module — full vertical slice
- [ ] `POST /auth/login` endpoint (can live in `users/infrastructure/http/auth.router.ts`)

### Phase 3 — classes
- [ ] `classes` module — domain + application + infrastructure
- [ ] `RecurrenceRule` entity and its repository
- [ ] `session-generator.job.ts` — basic version generating sessions for next 60 days

### Phase 4 — sessions
- [ ] `sessions` module — domain + application + infrastructure
- [ ] `GET /sessions?from=&to=` — the primary query for the weekly schedule view
- [ ] Session cancellation with cascade to enrollments

### Phase 5 — enrollments (core business logic)
- [ ] `enrollments` module — domain + application + infrastructure
- [ ] `EnrollUserUseCase` — with tier check + capacity check + waitlist fallback
- [ ] `CancelEnrollmentUseCase` — with waitlist promotion in transaction
- [ ] `ListUserEnrollmentsUseCase`
- [ ] Admin endpoints: assign user to session, mark attendance

### Phase 6 — special events
- [ ] `events` module — domain + application + infrastructure
- [ ] Guest registration flow (abstract user creation + participant link)

### Phase 7 — hardening
- [ ] Unit tests for all use cases (domain layer — no DB, no HTTP)
- [ ] Integration tests for all repository implementations
- [ ] E2E tests for critical flows: enroll, cancel + waitlist promotion, tier rejection
- [ ] Rate limiting middleware (`express-rate-limit`)
- [ ] Pagination on all list endpoints
- [ ] `PATCH /sessions/:id` — override capacity triggers waitlist promotion if new capacity > current confirmed count

---

## When adding a new module — checklist

Follow this sequence every time, without skipping steps:

1. Create `src/modules/{name}/domain/{name}.entity.ts` — entity with `create()` and `reconstitute()` static methods
2. Create `src/modules/{name}/domain/{name}.repository.ts` — repository interface
3. Create `src/modules/{name}/domain/{name}.errors.ts` — domain error classes
4. Create `src/modules/{name}/domain/{name}.types.ts` — enums
5. Create use cases in `application/use-cases/` — one file per use case
6. Create `application/{name}.dto.ts`
7. Create `application/{name}.service.ts`
8. Create `infrastructure/persistence/{name}.repository.impl.ts`
9. Create `infrastructure/persistence/{name}.mapper.ts`
10. Create `infrastructure/http/{name}.schema.ts` — zod schemas
11. Create `infrastructure/http/{name}.controller.ts`
12. Create `infrastructure/http/{name}.router.ts` — wires all DI
13. Register router in `src/app.ts`
14. Add new domain error names to `DOMAIN_ERROR_MAP` in `error.handler.ts`
15. Write unit tests for use cases
16. Write integration tests for repository impl

---

## Environment variables required

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=dojo_user
DB_PASSWORD=secret
DB_NAME=dojo_db
JWT_SECRET=at-least-32-characters-long-secret
JWT_EXPIRES_IN=7d
SESSION_GENERATION_DAYS_AHEAD=60
```

---

## Critical architecture rules — never break these

| Rule | Reason |
|------|--------|
| `domain/` imports nothing external | Keeps business rules testable without infrastructure |
| `shared/` never imports from modules | Prevents circular dependencies |
| Use cases receive interfaces, never implementations | Enables unit testing without a real DB |
| Wiring (DI) happens in `*.router.ts` only | One place to change a concrete implementation |
| Transactions wrap any multi-table write | Prevents partial state on failures |
| Session generation is a pre-computation job | Keeps `GET /sessions` fast — never compute recurrences at query time |
| Capacity check + waitlist add/promote runs in a transaction | Prevents race conditions on concurrent enrollments |
| Abstract users (`is_abstract = true`) cannot log in | They exist only for reporting in special events |
| Never leak stack traces to HTTP responses | `error.handler.ts` catches all unhandled errors and returns generic 500 |
