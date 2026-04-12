---
name: dojo-frontend-integration
description: Integration guide for frontend agents consuming the Dojo Management Backend.
---

# Dojo Frontend Integration Skill

Use this skill when developing the frontend for the Dojo Management system. It provides the contracts, business rules, and patterns needed to interact with the backend API.

## API Overview

- **Base URL**: `http://localhost:3000/api/v1`
- **Authentication**: Bearer Token (JWT).
- **Format**: JSON. All responses follow the `{ data: ... }` or `{ error: "..." }` pattern.

## Core Modules & Endpoints

### 1. Authentication (`/auth`)
- `POST /auth/login`: Authenticates and returns a `token` and `user` object (ID, Role, Tier).
- Roles: `ADMIN`, `INSTRUCTOR`, `MEMBER`.

### 2. Membership Tiers (`/tiers`)
- `GET /tiers`: List all tiers. Use this to show available plans.
- Properties: `name`, `level` (numeric priority), `description`.

### 3. Disciplines (`/disciplines`)
- `GET /disciplines`: Public list of martial arts (BJJ, Muay Thai, etc.).
- `POST /disciplines`: (Admin) Create a new discipline.

### 4. Class Templates (`/classes`)
- `GET /classes`: List class blueprints. Can be filtered by `disciplineId`.
- **Recurrence Rules**:
  - `frequency`: `DAILY`, `WEEKLY`, `BIWEEKLY`, `MONTHLY`.
  - `daysOfWeek`: `MON`, `TUE`, `WED`, `THU`, `FRI`, `SAT`, `SUN`.
  - `startTime`: `HH:mm:ss`.
  - `durationMinutes`: Number.

### 5. Calendar Sessions (`/sessions`)
- `GET /sessions`: Returns specific occurrences in a range. **Use this for the Calendar view.**
- Query Params: `fromDate`, `toDate`, `classId`.
- `POST /sessions/generate`: (Admin) Projects templates into concrete sessions.

### 6. Enrollments (`/enrollments`)
- `POST /enrollments`: Join a session. Body: `{ sessionId }`.
- **Validation Rules (Frontend should expect these errors)**:
  - `Session is full`: When `currentCapacity >= totalCapacity`.
  - `Membership tier is too low`: When User Level < Class Min Level.
  - `User already enrolled`: Unique constraint violation.

## Data Mapping & Types

### User Shape
```typescript
interface User {
  id: string;
  name: string;
  role: 'ADMIN' | 'INSTRUCTOR' | 'MEMBER';
  membershipTierId: string | null;
}
```

### Session Shape
```typescript
interface Session {
  id: string;
  classId: string;
  startTime: string; // ISO DateTime
  endTime: string;   // ISO DateTime
  status: 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
  currentCapacity: number;
}
```

## Implementation Tips
- **Pre-flight**: Always check if the user has a `membershipTierId` before showing the "Enroll" button.
- **Date Handling**: All API dates are in UTC ISO-8601. Use `date-fns` or `dayjs` for local display.
- **Roles**: Hide "Generate Sessions" and "Create Class" buttons for non-ADMIN users.
