---
name: nodejs-ts-express-mysql2
description: "Use this skill whenever you need to write or modify TypeScript code in this project. Covers Node.js runtime, TypeScript compiler settings, Express setup, mysql2 usage, dependency injection, testing, error handling, and all coding conventions. Always use together with the dojo-architecture skill."
---

# Node.js + TypeScript + Express + mysql2 — coding conventions

## Stack overview

| Layer        | Technology                          | Version target |
|--------------|-------------------------------------|----------------|
| Runtime      | Node.js                             | ≥ 20 LTS       |
| Language     | TypeScript (strict mode)            | ≥ 5.4          |
| HTTP         | Express                             | 4.x            |
| DB driver    | mysql2 (promise API)                | 3.x            |
| Validation   | zod                                 | 3.x            |
| Auth         | jsonwebtoken                        | 9.x            |
| Hashing      | bcryptjs                            | 2.x            |
| UUID         | uuid (v4)                           | 9.x            |
| Dev tools    | tsx, nodemon                        | latest          |
| Test         | vitest                              | latest          |

---

## Project bootstrap

```bash
npm init -y
npm i express mysql2 zod jsonwebtoken bcryptjs uuid dotenv express-rate-limit cors helmet
npm i -D typescript @types/node @types/express @types/jsonwebtoken @types/bcryptjs @types/uuid @types/cors tsx nodemon vitest
npx tsc --init
```

---

## tsconfig.json — required settings

```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

Key rules:
- **`strict: true`** — never disable. No `any` unless explicitly justified with `// eslint-disable-next-line`.
- **`module: "Node16"`** — use `.js` extensions in imports (`import { X } from './foo.js'`).
- All source files use `.ts` extension.

---

## File naming conventions

| What                     | Pattern                              | Example                        |
|--------------------------|--------------------------------------|--------------------------------|
| Entity                   | `{name}.entity.ts`                   | `user.entity.ts`               |
| Repository interface     | `{name}.repository.ts`              | `user.repository.ts`           |
| Repository implementation| `{name}.repository.impl.ts`         | `user.repository.impl.ts`     |
| Mapper                   | `{name}.mapper.ts`                   | `user.mapper.ts`               |
| Use case                 | `{verb}-{noun}.usecase.ts`          | `create-user.usecase.ts`       |
| Service (façade)         | `{module}.service.ts`               | `users.service.ts`             |
| DTO file                 | `{module}.dto.ts`                    | `users.dto.ts`                 |
| Controller               | `{module}.controller.ts`            | `users.controller.ts`          |
| Router                   | `{module}.router.ts`                | `users.router.ts`              |
| Zod schemas              | `{module}.schema.ts`                | `users.schema.ts`              |
| Domain errors            | `{name}.errors.ts`                  | `user.errors.ts`               |
| Domain types/enums       | `{name}.types.ts`                   | `user.types.ts`                |
| Job                      | `{name}.job.ts`                      | `session-generator.job.ts`     |
| Migration                | `{NNN}-{description}.sql`           | `001-create-users.sql`         |
| Config                   | `env.ts`                             | `src/config/env.ts`            |

---

## TypeScript patterns

### Entity (domain layer)

Entities are immutable value holders. Use `private constructor` + static factory methods.

```typescript
import { BaseEntity } from '../../../shared/domain/base.entity.js';
import { UserRole, UserStatus } from './user.types.js';

interface UserProps {
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  membershipTierId: string | null;
  isAbstract: boolean;
  status: UserStatus;
}

export class User extends BaseEntity<UserProps> {
  get email(): string { return this.props.email; }
  get name(): string { return this.props.name; }
  get passwordHash(): string { return this.props.passwordHash; }
  get role(): UserRole { return this.props.role; }
  get membershipTierId(): string | null { return this.props.membershipTierId; }
  get isAbstract(): boolean { return this.props.isAbstract; }
  get status(): UserStatus { return this.props.status; }

  /** Factory — new entity (generates id + timestamps). */
  static create(props: UserProps): User {
    return new User(props);
  }

  /** Reconstitute from DB row — no new id, no new timestamps. */
  static reconstitute(id: string, props: UserProps, createdAt: Date, updatedAt: Date): User {
    return new User(props, id, createdAt, updatedAt);
  }
}
```

Rules:
- **ZERO external imports** — no express, no mysql2, no zod.
- Properties are exposed via getters, never public fields.
- `create()` is for brand-new entities.
- `reconstitute()` is for hydrating from the database.

---

### BaseEntity (shared/domain)

```typescript
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseEntity<T> {
  readonly id: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  protected readonly props: T;

  protected constructor(props: T, id?: string, createdAt?: Date, updatedAt?: Date) {
    this.id = id ?? uuidv4();
    this.createdAt = createdAt ?? new Date();
    this.updatedAt = updatedAt ?? new Date();
    this.props = Object.freeze(props);
  }
}
```

---

### Result type (shared/domain)

```typescript
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const Ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const Err = <E>(error: E): Result<never, E> => ({ ok: false, error });
```

Every use case returns `Promise<Result<DTO, DomainError>>`. Controllers check `result.ok` and respond accordingly.

---

### Pagination (shared/domain)

```typescript
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const paginate = <T>(data: T[], total: number, params: PaginationParams): PaginatedResult<T> => ({
  data,
  total,
  page: params.page,
  limit: params.limit,
  totalPages: Math.ceil(total / params.limit),
});
```

---

### Repository interface (domain layer)

```typescript
import { User } from './user.entity.js';
import { PaginationParams, PaginatedResult } from '../../../shared/domain/pagination.js';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(params: PaginationParams): Promise<PaginatedResult<User>>;
  save(user: User): Promise<void>;
  update(user: User): Promise<void>;
  delete(id: string): Promise<void>;
}
```

Rules:
- Interfaces only — no implementation.
- Methods receive and return **domain entities**, never raw rows.
- This file lives in `domain/`, never in `infrastructure/`.

---

### Domain errors

```typescript
export class UserNotFoundError extends Error {
  readonly name = 'UserNotFoundError';
  constructor(id: string) {
    super(`User with id "${id}" not found`);
  }
}

export class DuplicateEmailError extends Error {
  readonly name = 'DuplicateEmailError';
  constructor(email: string) {
    super(`Email "${email}" is already registered`);
  }
}
```

Rules:
- One file per module: `{name}.errors.ts`.
- Extend `Error`, set `readonly name`.
- No HTTP status codes — that mapping lives in `error.handler.ts`.

---

### Domain enums / types

```typescript
export enum UserRole {
  ADMIN = 'ADMIN',
  INSTRUCTOR = 'INSTRUCTOR',
  MEMBER = 'MEMBER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}
```

Rules:
- Use TypeScript `enum` with string values matching the ENUM columns in MySQL.
- One file per module.

---

### DTO (application layer)

```typescript
export interface CreateUserDto {
  email: string;
  name: string;
  password: string;
  role: string;
  membershipTierId?: string;
}

export interface UserResponseDto {
  id: string;
  email: string;
  name: string;
  role: string;
  membershipTierId: string | null;
  status: string;
  createdAt: string;  // ISO 8601
  updatedAt: string;  // ISO 8601
}
```

Rules:
- Plain TypeScript interfaces — never classes.
- Input DTOs match what the HTTP layer sends.
- Response DTOs match what the API returns (dates as ISO strings).

---

### Use case (application layer)

```typescript
import { IUserRepository } from '../domain/user.repository.js';
import { User } from '../domain/user.entity.js';
import { DuplicateEmailError } from '../domain/user.errors.js';
import { UserRole, UserStatus } from '../domain/user.types.js';
import { CreateUserDto, UserResponseDto } from '../users.dto.js';
import { Result, Ok, Err } from '../../../shared/domain/result.js';
import bcrypt from 'bcryptjs';

export class CreateUserUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(dto: CreateUserDto): Promise<Result<UserResponseDto, DuplicateEmailError>> {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) return Err(new DuplicateEmailError(dto.email));

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = User.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: dto.role as UserRole,
      membershipTierId: dto.membershipTierId ?? null,
      isAbstract: false,
      status: UserStatus.ACTIVE,
    });

    await this.userRepo.save(user);

    return Ok({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      membershipTierId: user.membershipTierId,
      status: user.status,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });
  }
}
```

Rules:
- **One use case per file**, one `execute()` method.
- Constructor receives repository **interfaces** only.
- Returns `Result<DTO, DomainError>` — never throws for business errors.
- `bcrypt` is the only allowed library in the application layer (for password hashing). Everything else is infrastructure.

---

### Service (application layer — façade)

```typescript
import { IUserRepository } from '../domain/user.repository.js';
import { CreateUserUseCase } from './use-cases/create-user.usecase.js';
import { CreateUserDto, UserResponseDto } from '../users.dto.js';
import { Result } from '../../../shared/domain/result.js';
import { DuplicateEmailError } from '../domain/user.errors.js';

export class UsersService {
  private readonly createUser: CreateUserUseCase;

  constructor(userRepo: IUserRepository) {
    this.createUser = new CreateUserUseCase(userRepo);
  }

  create(dto: CreateUserDto): Promise<Result<UserResponseDto, DuplicateEmailError>> {
    return this.createUser.execute(dto);
  }
}
```

Rules:
- One service per module.
- Instantiates use cases internally, delegates to them.
- Controller calls service, never use cases directly.

---

### Mapper (infrastructure/persistence)

```typescript
import { RowDataPacket } from 'mysql2';
import { User } from '../../domain/user.entity.js';
import { UserRole, UserStatus } from '../../domain/user.types.js';

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: string;
  membership_tier_id: string | null;
  is_abstract: number;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export class UserMapper {
  static toDomain(row: UserRow): User {
    return User.reconstitute(
      row.id,
      {
        email: row.email,
        name: row.name,
        passwordHash: row.password_hash,
        role: row.role as UserRole,
        membershipTierId: row.membership_tier_id,
        isAbstract: row.is_abstract === 1,
        status: row.status as UserStatus,
      },
      row.created_at,
      row.updated_at,
    );
  }
}
```

Rules:
- Converts SQL `snake_case` rows → domain entities with `camelCase` props.
- `toDomain()` is a static method.
- `TINYINT(1)` → `boolean` conversion happens here.
- `RowDataPacket` from mysql2 is the row base type.

---

### Repository implementation (infrastructure/persistence)

```typescript
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { IUserRepository } from '../../domain/user.repository.js';
import { User } from '../../domain/user.entity.js';
import { UserMapper } from './user.mapper.js';
import { PaginationParams, PaginatedResult, paginate } from '../../../../shared/domain/pagination.js';

export class UserRepositoryImpl implements IUserRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<User | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM users WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? UserMapper.toDomain(rows[0] as any) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email],
    );
    return rows.length > 0 ? UserMapper.toDomain(rows[0] as any) : null;
  }

  async findAll(params: PaginationParams): Promise<PaginatedResult<User>> {
    const offset = (params.page - 1) * params.limit;

    const [countRows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) as total FROM users',
    );
    const total = (countRows[0] as any).total as number;

    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [params.limit, offset],
    );
    const users = rows.map((row) => UserMapper.toDomain(row as any));

    return paginate(users, total, params);
  }

  async save(user: User): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `INSERT INTO users (id, email, name, password_hash, role, membership_tier_id, is_abstract, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, user.email, user.name, user.passwordHash, user.role, user.membershipTierId, user.isAbstract ? 1 : 0, user.status, user.createdAt, user.updatedAt],
    );
  }

  async update(user: User): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `UPDATE users SET email = ?, name = ?, password_hash = ?, role = ?, membership_tier_id = ?, is_abstract = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [user.email, user.name, user.passwordHash, user.role, user.membershipTierId, user.isAbstract ? 1 : 0, user.status, user.id],
    );
  }

  async delete(id: string): Promise<void> {
    await this.pool.execute<ResultSetHeader>('DELETE FROM users WHERE id = ?', [id]);
  }
}
```

Rules:
- Always use **parameterized queries** (`?` placeholders) — never string interpolation.
- Import `Pool` from `mysql2/promise`, not from `mysql2`.
- Use `execute()` (prepared statements), not `query()`.
- `boolean` → `TINYINT(1)` conversion: `user.isAbstract ? 1 : 0`.
- Pagination: `LIMIT ? OFFSET ?` + separate `COUNT(*)` query.

---

### Zod schemas (infrastructure/http)

```typescript
import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    name: z.string().min(1).max(255),
    password: z.string().min(8).max(128),
    role: z.enum(['ADMIN', 'INSTRUCTOR', 'MEMBER']).default('MEMBER'),
    membershipTierId: z.string().uuid().optional(),
  }),
});

export const getUserParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listUsersQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
```

Rules:
- Wrap in `z.object({ body/params/query })` to match the validate middleware.
- Use `z.coerce.number()` for query string numbers.
- Export inferred types with `z.infer`.
- Validation lives here — never in controllers or use cases.

---

### Validate middleware (shared/infrastructure/http)

```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validate = (schema: ZodSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(error); // caught by error handler
      } else {
        next(error);
      }
    }
  };
```

---

### Controller (infrastructure/http)

```typescript
import { Request, Response, NextFunction } from 'express';
import { UsersService } from '../../application/users.service.js';
import { CreateUserInput } from './users.schema.js';

export class UsersController {
  constructor(private readonly service: UsersService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as CreateUserInput;
      const result = await this.service.create(body);

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(201).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const result = await this.service.findAll({ page, limit });

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json(result.value);
    } catch (error) {
      next(error);
    }
  };
}
```

Rules:
- All methods are **arrow functions** (preserves `this` binding).
- Handlers delegate to service, never contain business logic.
- On `result.ok === false`, forward the domain error to `next()`.
- On unexpected errors, `catch` forwards to `next()`.
- Response shape: `{ data: T }` for single items, `{ data: T[], total, page, limit, totalPages }` for lists.

---

### Router — DI wiring (infrastructure/http)

```typescript
import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { UserRepositoryImpl } from '../persistence/user.repository.impl.js';
import { UsersService } from '../../application/users.service.js';
import { UsersController } from './users.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { authorize } from '../../../../shared/infrastructure/auth/roles.guard.js';
import { createUserSchema, getUserParamsSchema, listUsersQuerySchema } from './users.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const userRepo = new UserRepositoryImpl(pool);
const service  = new UsersService(userRepo);
const ctrl     = new UsersController(service);

// ── Routes ────────────────────────────────────────────────
router.get('/',    authenticate, authorize('ADMIN'), validate(listUsersQuerySchema), ctrl.findAll);
router.post('/',   authenticate, authorize('ADMIN'), validate(createUserSchema),     ctrl.create);
router.get('/:id', authenticate, validate(getUserParamsSchema),                      ctrl.findById);

export { router as usersRouter };
```

Rules:
- **DI happens here and only here.** No service locator, no DI container.
- Middleware order: `authenticate` → `authorize` → `validate` → `controller`.
- Export a named router constant.

---

### Error handler (shared/infrastructure/http)

```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

const DOMAIN_ERROR_MAP: Record<string, number> = {
  UserNotFoundError: 404,
  DuplicateEmailError: 409,
  InsufficientMembershipError: 403,
  SessionFullError: 409,
  EnrollmentNotFoundError: 404,
  // add new domain errors here as modules grow
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Known domain errors
  const statusCode = DOMAIN_ERROR_MAP[err.name];
  if (statusCode) {
    res.status(statusCode).json({ error: err.message });
    return;
  }

  // Unknown errors — never leak stack traces
  console.error('[UNHANDLED ERROR]', err);
  res.status(500).json({ error: 'Internal server error' });
};
```

---

### DB pool (shared/infrastructure/database)

```typescript
import mysql from 'mysql2/promise';
import { env } from '../../../config/env.js';

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00',
  dateStrings: false,
});
```

Rules:
- Always use the **promise** API (`mysql2/promise`).
- `timezone: '+00:00'` — all dates stored and returned as UTC.
- Single pool instance, imported by all repository implementations.

---

### Transaction helper (shared/infrastructure/database)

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

Usage in use cases that need atomicity (e.g., enroll + waitlist):
```typescript
await withTransaction(this.pool, async (conn) => {
  // all queries use `conn.execute(...)` instead of `pool.execute(...)`
});
```

---

### JWT middleware (shared/infrastructure/auth)

```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../../config/env.js';

export interface AuthPayload {
  userId: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid token' });
    return;
  }

  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};
```

---

### Roles guard (shared/infrastructure/auth)

```typescript
import { Request, Response, NextFunction } from 'express';

export const authorize = (...roles: string[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
```

---

### Env config (src/config/env.ts)

```typescript
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),
  SESSION_GENERATION_DAYS_AHEAD: z.coerce.number().default(60),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
```

Rules:
- Fails fast if any required variable is missing.
- Use `z.coerce.number()` for numeric env vars.

---

### app.ts

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './shared/infrastructure/http/error.handler.js';
import { requestLogger } from './shared/infrastructure/http/request-logger.js';
import { usersRouter } from './modules/users/infrastructure/http/users.router.js';
// import other routers...

export const createApp = (): express.Application => {
  const app = express();

  // ── Global middleware ──────────────────────
  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  // ── Routes ─────────────────────────────────
  app.use('/api/v1/users', usersRouter);
  // app.use('/api/v1/disciplines', disciplinesRouter);
  // app.use('/api/v1/classes', classesRouter);
  // ...

  // ── Health check ───────────────────────────
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ── Error handler (must be last) ──────────
  app.use(errorHandler);

  return app;
};
```

---

### server.ts

```typescript
import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './shared/infrastructure/database/db.client.js';

const start = async (): Promise<void> => {
  // Verify DB connection
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed', error);
    process.exit(1);
  }

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT} (${env.NODE_ENV})`);
  });

  // Graceful shutdown
  const shutdown = async (): Promise<void> => {
    console.log('\n🔄 Shutting down gracefully...');
    server.close();
    await pool.end();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

start();
```

---

### package.json scripts

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "tsc --noEmit"
  }
}
```

---

## Import rules

1. All relative imports use the `.js` extension: `import { X } from './foo.js'`.
2. Domain layer imports nothing external (no npm packages except `uuid` in `BaseEntity`).
3. Application layer may import `bcryptjs` only. Everything else comes from domain.
4. Infrastructure layer may import any npm packages.
5. Modules import from `shared/`. `shared/` **never** imports from modules.
6. Cross-module imports: only **domain types** (entity types, enums). Never services, repos impls, or controllers.

---

## Error handling rules

1. Business errors → return `Err(new DomainError(...))` — **never throw**.
2. Unexpected errors → let them bubble up to `errorHandler`.
3. Controllers: `try/catch` around the handler, forward all errors to `next(error)`.
4. Never return stack traces in HTTP responses.
5. Register every new domain error class in `DOMAIN_ERROR_MAP` with its HTTP status code.

---

## Testing conventions

### Unit tests (use cases)

```typescript
import { describe, it, expect, vi } from 'vitest';
import { CreateUserUseCase } from './create-user.usecase.js';
import { IUserRepository } from '../../domain/user.repository.js';

const mockRepo: IUserRepository = {
  findById: vi.fn(),
  findByEmail: vi.fn(),
  findAll: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

describe('CreateUserUseCase', () => {
  it('should return Err when email already exists', async () => {
    vi.mocked(mockRepo.findByEmail).mockResolvedValueOnce({} as any);
    const useCase = new CreateUserUseCase(mockRepo);

    const result = await useCase.execute({
      email: 'test@test.com',
      name: 'Test',
      password: '12345678',
      role: 'MEMBER',
    });

    expect(result.ok).toBe(false);
  });
});
```

Rules:
- Test files: `{name}.test.ts` co-located next to the file being tested.
- Mock repository interfaces, not implementations.
- No database, no HTTP, no side effects.

### Integration tests (repositories)

- Use a real test database.
- Run migrations before each test suite.
- Wrap each test in a transaction and roll back.

---

## SQL migration conventions

- File location: `migrations/{NNN}-{description}.sql`
- Sequential numbering: `001`, `002`, `003`...
- Each file is idempotent when possible (`CREATE TABLE IF NOT EXISTS`).
- Use `CHAR(36)` for UUIDs, `DATETIME` for timestamps, `ENUM()` for constrained strings.
- `TINYINT(1)` for boolean columns.
- Always include `created_at` and `updated_at` with `DEFAULT NOW()`.
- Foreign keys with explicit `REFERENCES`.

---

## General TypeScript rules

1. **No `any`** — use `unknown` and narrow with type guards. Exception: mapper `as any` for RowDataPacket casts.
2. **Prefer `const` over `let`** — never use `var`.
3. **Use `readonly`** liberally — especially constructor parameters and entity properties.
4. **Async/await** everywhere — no raw promises with `.then()`.
5. **No default exports** — always named exports.
6. **String enums** for MySQL ENUM mappings.
7. **Dates**: create with `new Date()`, store as `DATETIME` in MySQL, return as ISO 8601 strings in API responses.
8. **Null vs undefined**: use `null` for database NULLs and explicit absence. Use `undefined` for optional DTO fields.
