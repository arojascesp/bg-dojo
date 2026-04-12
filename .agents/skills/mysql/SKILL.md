---
name: mysql
description: "Use when you need to interact with the mysql database. This skill is not a replacement for the nodejs-ts-express-mysql2 skill. It is a helper skill that is used by the nodejs-ts-express-mysql2 skill."
---

# MySQL — database conventions

## Connection

- Driver: `mysql2` with the **promise API** (`mysql2/promise`).
- Single connection pool defined in `src/shared/infrastructure/database/db.client.ts`.
- All repositories receive the `Pool` via constructor injection.
- `timezone: '+00:00'` — all dates are stored and read as UTC.
- `dateStrings: false` — driver returns `Date` objects, not strings.

---

## Query rules

### Always parameterized

```sql
-- ✅ Correct
SELECT * FROM users WHERE id = ?
-- ❌ Never
SELECT * FROM users WHERE id = '${id}'
```

- Use `?` placeholders in **every** query. No exceptions.
- Pass values as an array in the second argument of `pool.query()`.

### Use `pool.query()` for all operations

```typescript
const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
const [result] = await pool.query('INSERT INTO users (...) VALUES (...)', [values]);
```

- `query()` returns `[rows, fields]` for SELECT, `[ResultSetHeader, fields]` for INSERT/UPDATE/DELETE.
- Use `ResultSetHeader` to check `affectedRows`, `insertId`, etc.

---

## Data type mappings

| MySQL type          | TypeScript type     | Notes                                          |
|---------------------|---------------------|-------------------------------------------------|
| `CHAR(36)`          | `string`            | UUIDs — generated with `uuid.v4()` in Node      |
| `VARCHAR(N)`        | `string`            |                                                  |
| `TEXT`              | `string`            |                                                  |
| `INT`               | `number`            |                                                  |
| `TINYINT(1)`        | `boolean`           | `0` = false, `1` = true. Convert in mapper      |
| `ENUM(...)`         | `string` (TS enum)  | Map to TypeScript `enum` with matching values    |
| `DATETIME`          | `Date`              | Driver returns `Date`. Store UTC always          |
| `DATE`              | `Date` or `string`  | For date-only fields (e.g. `start_date`)         |
| `JSON`              | `string[]` / object | Parse with `JSON.parse()` if driver returns string |
| `DECIMAL(M,D)`      | `number`            | Use `parseFloat()` if driver returns string      |

### Boolean conversion in mappers

```typescript
// DB → Domain (in mapper)
isAbstract: row.is_abstract === 1

// Domain → DB (in repository impl)
user.isAbstract ? 1 : 0
```

### UUID generation

- UUIDs are generated in the **application layer** (via `BaseEntity` constructor with `uuid.v4()`).
- MySQL stores them as `CHAR(36)`, never as `BINARY(16)`.
- Never use MySQL's `UUID()` function.

---

## Naming conventions

### Tables

- Plural, `snake_case`: `users`, `class_sessions`, `recurrence_rules`, `special_events`.
- Join tables: `{table_a}_{table_b}` or descriptive name (e.g. `special_event_participants`).

### Columns

- `snake_case` always: `created_at`, `password_hash`, `membership_tier_id`.
- Primary key: `id CHAR(36)`.
- Foreign keys: `{referenced_table_singular}_id` — e.g. `user_id`, `class_id`, `session_id`.
- Timestamps: `created_at`, `updated_at` on every table.
- Boolean columns: descriptive name with `is_` or `allows_` prefix — `is_active`, `is_abstract`, `allows_external`.
- Status columns: `status ENUM(...)`.

### Indexes

- Primary keys are automatically indexed.
- Add explicit indexes on:
  - All foreign key columns: `INDEX idx_{table}_{column} ({column})`
  - Columns used in WHERE clauses frequently: `email`, `status`, `starts_at`
  - Unique constraints: `UNIQUE KEY uq_{table}_{column} ({column})`
  - Composite lookups: `UNIQUE KEY uq_{table}_{col1}_{col2} ({col1}, {col2})`

### Constraints

- Foreign keys: `CONSTRAINT fk_{table}_{column} FOREIGN KEY ({column}) REFERENCES {other_table}(id)`
- Unique: `UNIQUE KEY uq_{table}_{column(s)} ({column(s)})`
- Check constraints where applicable (MySQL 8.0+).

---

## Migration conventions

### File format

```
migrations/
├── 001-create-users.sql
├── 002-create-disciplines.sql
├── 003-create-classes.sql
├── 004-create-sessions.sql
├── 005-create-enrollments.sql
└── 006-create-events.sql
```

- Sequential numbering: `001`, `002`, `003`...
- One migration per logical unit (usually one table or one set of related tables).
- File name: `{NNN}-{description}.sql`.

### Migration template

```sql
-- Migration: 001-create-users.sql
-- Description: Create users and membership_tiers tables

CREATE TABLE IF NOT EXISTS membership_tiers (
  id          CHAR(36) PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  level       INT NOT NULL,
  description TEXT,
  created_at  DATETIME NOT NULL DEFAULT NOW(),
  updated_at  DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id                 CHAR(36) PRIMARY KEY,
  email              VARCHAR(255) NOT NULL,
  name               VARCHAR(255) NOT NULL,
  password_hash      VARCHAR(255) NOT NULL,
  role               ENUM('ADMIN','INSTRUCTOR','MEMBER') NOT NULL DEFAULT 'MEMBER',
  membership_tier_id CHAR(36),
  is_abstract        TINYINT(1) NOT NULL DEFAULT 0,
  status             ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at         DATETIME NOT NULL DEFAULT NOW(),
  updated_at         DATETIME NOT NULL DEFAULT NOW(),

  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_status (status),
  INDEX idx_users_membership_tier (membership_tier_id),
  CONSTRAINT fk_users_membership_tier
    FOREIGN KEY (membership_tier_id) REFERENCES membership_tiers(id)
);
```

### Rules

- Use `CREATE TABLE IF NOT EXISTS` for idempotency.
- Define foreign keys **after** the referenced table is created (order migrations accordingly).
- Always include `created_at DATETIME NOT NULL DEFAULT NOW()` and `updated_at DATETIME NOT NULL DEFAULT NOW()`.
- `ENUM` values must match the TypeScript `enum` string values exactly.
- Use `TINYINT(1)` for booleans with `DEFAULT 0` or `DEFAULT 1`.
- `TEXT` for long/unbounded strings, `VARCHAR(N)` for bounded strings.
- `JSON` type for structured data (e.g. `days_of_week JSON NOT NULL`).

---

## Transaction patterns

### When to use transactions

- Any operation that writes to **more than one table**.
- Any operation that reads-then-writes where consistency matters (e.g. capacity check → enroll).
- Specifically required for:
  - Enrollment creation (capacity check + insert enrollment OR waitlist)
  - Enrollment cancellation + waitlist promotion
  - Session cancellation + cascade enrollment cancellations
  - Special event registration with abstract user creation

### Transaction helper

```typescript
import { Pool, PoolConnection } from 'mysql2/promise';

export async function withTransaction<T>(
  pool: Pool,
  callback: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
```

### Usage in repository

When a use case needs a transaction, the repository methods should accept an optional connection parameter:

```typescript
async create(user: User, conn?: PoolConnection): Promise<void> {
  const queryRunner = conn ?? this.pool;
  await queryRunner.query('INSERT INTO users ...', [...]);
}
```

---

## Common query patterns

### Pagination

```sql
-- Count total
SELECT COUNT(*) AS total FROM users WHERE status = ?

-- Fetch page
SELECT * FROM users WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?
```

- `LIMIT` = page size, `OFFSET` = `(page - 1) * limit`.
- Always pair with a separate `COUNT(*)` query for total.

### Checking existence

```sql
SELECT 1 FROM enrollments WHERE session_id = ? AND user_id = ? AND status != 'CANCELLED' LIMIT 1
```

- Use `SELECT 1 ... LIMIT 1` instead of `SELECT COUNT(*)` for existence checks.

### Aggregate queries

```sql
-- Count confirmed enrollments for a session
SELECT COUNT(*) AS confirmed_count
FROM enrollments
WHERE session_id = ? AND status = 'CONFIRMED'
```

### Date range queries

```sql
-- Sessions in a date range
SELECT * FROM class_sessions
WHERE starts_at >= ? AND starts_at < ?
ORDER BY starts_at ASC
```

- Use `>=` and `<` for date ranges (inclusive start, exclusive end).
- Pass `Date` objects as parameters — the driver handles conversion.

### Soft status filtering

```sql
-- Only active records
SELECT * FROM classes WHERE is_active = 1
SELECT * FROM users WHERE status = 'ACTIVE'
```

### INSERT with duplicate check (idempotent)

```sql
-- Session generator: only insert if not exists
INSERT INTO class_sessions (id, class_id, starts_at, duration_minutes, status, created_at, updated_at)
SELECT ?, ?, ?, ?, 'SCHEDULED', NOW(), NOW()
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM class_sessions WHERE class_id = ? AND starts_at = ?
)
```

---

## Result handling in TypeScript

### SELECT queries

```typescript
const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
const data = rows as any[];
// data is an array of row objects
```

### INSERT / UPDATE / DELETE

```typescript
import { ResultSetHeader } from 'mysql2';

const [result] = await pool.query('INSERT INTO users (...) VALUES (...)', [values]);
const header = result as ResultSetHeader;
// header.affectedRows — number of rows affected
// header.insertId — auto-increment id (not used with UUID PKs)
```

---

## Performance guidelines

1. **Index foreign keys** — MySQL does not auto-index FK columns.
2. **Avoid `SELECT *` in production** — list specific columns when performance matters. For initial development, `SELECT *` is acceptable.
3. **Use `LIMIT`** on all list queries to prevent unbounded result sets.
4. **Prefer `EXISTS`** over `COUNT(*)` for boolean checks.
5. **Keep transactions short** — do not include external API calls or slow computations inside a transaction.
6. **Connection pool size** — `connectionLimit: 10` is the default. Adjust based on concurrency needs.

---

## MySQL version requirements

- **MySQL 8.0+** required for:
  - `JSON` column type
  - Window functions (if needed)
  - Common Table Expressions (CTEs)
  - `CHECK` constraints
  - Default expressions with `NOW()`

