export const swaggerDocument: Record<string, unknown> = {
  openapi: '3.0.3',
  info: {
    title: 'BG Dojo API',
    description: 'REST API for managing martial arts classes in a dojo. Members can browse sessions, enroll, and cancel attendance. Admins create classes, assign instructors, and manage events.',
    version: '1.0.0',
    contact: {
      name: 'BG Dojo',
    },
  },
  servers: [
    {
      url: '/api/v1',
      description: 'API v1',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT token obtained from POST /auth/login',
      },
    },
    schemas: {
      // ── Auth schemas ──────────────────────────
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@dojo.com' },
          password: { type: 'string', minLength: 1, example: 'SecureP@ss123' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          data: {
            type: 'object',
            properties: {
              token: { type: 'string', example: 'eyJhbGciOiJIUzI1...' },
              user: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  email: { type: 'string', format: 'email' },
                  name: { type: 'string' },
                  role: { type: 'string', enum: ['ADMIN', 'INSTRUCTOR', 'MEMBER'] },
                },
              },
            },
          },
        },
      },

      // ── User schemas ──────────────────────────
      CreateUserRequest: {
        type: 'object',
        required: ['email', 'name', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'john@dojo.com' },
          name: { type: 'string', minLength: 1, maxLength: 255, example: 'John Doe' },
          password: { type: 'string', minLength: 8, maxLength: 128, example: 'SecureP@ss123' },
          role: { type: 'string', enum: ['ADMIN', 'INSTRUCTOR', 'MEMBER'], default: 'MEMBER' },
          membershipTierId: { type: 'string', format: 'uuid', nullable: true },
        },
      },
      UserResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string' },
          role: { type: 'string', enum: ['ADMIN', 'INSTRUCTOR', 'MEMBER'] },
          membershipTierId: { type: 'string', format: 'uuid', nullable: true },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'] },
          tokenBalance: { type: 'integer' },
          hasUnlimitedTokens: { type: 'boolean' },
          tokensExpireAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      PaginatedUsers: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/UserResponse' },
          },
          total: { type: 'integer' },
          page: { type: 'integer' },
          limit: { type: 'integer' },
          totalPages: { type: 'integer' },
        },
      },

      // ── Health schemas ────────────────────────
      HealthResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'ok' },
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
      HealthErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Database unreachable' },
        },
      },

      // ── Error schemas ─────────────────────────
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string' },
        },
      },
      ValidationError: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Validation failed' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                path: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },

      // ── Membership Tier schemas ───────────────
      MembershipTierRequest: {
        type: 'object',
        required: ['name', 'level'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100, example: 'Basic' },
          level: { type: 'integer', minimum: 0, example: 1 },
          description: { type: 'string', maxLength: 500, nullable: true, example: 'Access to basic sessions' },
          tokensPerRenewal: { type: 'integer', minimum: 0, default: 0 },
          isUnlimited: { type: 'boolean', default: false },
        },
      },
      MembershipTierResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          level: { type: 'integer' },
          description: { type: 'string', nullable: true },
          tokensPerRenewal: { type: 'integer' },
          isUnlimited: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },

      // ── Discipline schemas ────────────────────
      DisciplineRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100, example: 'Jiu-Jitsu' },
          description: { type: 'string', maxLength: 1000, nullable: true, example: 'The gentle art.' },
        },
      },
      DisciplineResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          description: { type: 'string', nullable: true },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },

      // ── Class schemas ─────────────────────────
      RecurrenceRule: {
        type: 'object',
        required: ['frequency', 'daysOfWeek', 'startDate'],
        properties: {
          frequency: { type: 'string', enum: ['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY'] },
          daysOfWeek: {
            type: 'array',
            items: { type: 'string', enum: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] },
          },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      ClassRequest: {
        type: 'object',
        required: ['title', 'disciplineId', 'instructorId', 'capacity'],
        properties: {
          title: { type: 'string', example: 'Fundamentals BJJ' },
          disciplineId: { type: 'string', format: 'uuid' },
          instructorId: { type: 'string', format: 'uuid' },
          capacity: { type: 'integer', minimum: 1, example: 20 },
          minMembershipTierId: { type: 'string', format: 'uuid', nullable: true },
          classType: { type: 'string', enum: ['REGULAR', 'SPECIAL_EVENT', 'SEMINAR', 'WORKSHOP'], default: 'REGULAR' },
          location: { type: 'string', nullable: true, example: 'Mat 1' },
          notes: { type: 'string', nullable: true },
          recurrence: { $ref: '#/components/schemas/RecurrenceRule' },
        },
      },
      ClassResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          disciplineId: { type: 'string', format: 'uuid' },
          instructorId: { type: 'string', format: 'uuid' },
          capacity: { type: 'integer' },
          minMembershipTierId: { type: 'string', format: 'uuid', nullable: true },
          classType: { type: 'string' },
          isActive: { type: 'boolean' },
          location: { type: 'string', nullable: true },
          notes: { type: 'string', nullable: true },
          recurrence: { $ref: '#/components/schemas/RecurrenceRule', nullable: true },
          refundWindowHours: { type: 'integer', default: 2 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },

      // ── Session schemas ───────────────────────
      SessionResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          classId: { type: 'string', format: 'uuid' },
          instructorId: { type: 'string', format: 'uuid' },
          startTime: { type: 'string', format: 'date-time' },
          endTime: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['SCHEDULED', 'CANCELLED', 'COMPLETED'] },
          currentCapacity: { type: 'integer' },
        },
      },
      GenerateSessionsRequest: {
        type: 'object',
        required: ['fromDate', 'toDate'],
        properties: {
          classId: { type: 'string', format: 'uuid', nullable: true },
          disciplineId: { type: 'string', format: 'uuid', nullable: true },
          fromDate: { type: 'string', format: 'date-time' },
          toDate: { type: 'string', format: 'date-time' },
        },
      },

      // ── Enrollment schemas ────────────────────
      EnrollmentRequest: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string', format: 'uuid' },
        },
      },
      EnrollmentResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          sessionId: { type: 'string', format: 'uuid' },
          status: { type: 'string', enum: ['ENROLLED', 'CANCELLED', 'ATTENDED'] },
          tokenRefunded: { type: 'boolean' },
          enrolledAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },

  paths: {
    // ── Health ─────────────────────────────────
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Verifies the API is running and the database is reachable.',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'Service is healthy',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/HealthResponse' } } },
          },
          '503': {
            description: 'Database unreachable',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/HealthErrorResponse' } } },
          },
        },
      },
    },

    // ── Auth ───────────────────────────────────
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login',
        description: 'Authenticates a user and returns a JWT token.',
        operationId: 'login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } },
          },
          '401': {
            description: 'Invalid credentials',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },

    // ── Users ──────────────────────────────────
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'List all users',
        description: 'Returns a paginated list of all users. **Admin only.**',
        operationId: 'listUsers',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, default: 1 },
            description: 'Page number',
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            description: 'Items per page',
          },
        ],
        responses: {
          '200': {
            description: 'Paginated user list',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedUsers' } } },
          },
          '401': {
            description: 'Missing or invalid token',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
          '403': {
            description: 'Insufficient permissions (not an admin)',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create a user',
        description: 'Creates a new user account. Passwords are hashed with bcrypt.',
        operationId: 'createUser',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateUserRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/UserResponse' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } },
          },
          '409': {
            description: 'Email already registered',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },

    '/users/email/{email}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by email',
        description: 'Finds a user by their email address.',
        operationId: 'getUserByEmail',
        parameters: [
          {
            name: 'email',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'email' },
            description: 'User email address',
            example: 'john@dojo.com',
          },
        ],
        responses: {
          '200': {
            description: 'User found',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/UserResponse' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid email format',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } },
          },
          '404': {
            description: 'User not found',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },

    // ── Membership Tiers ───────────────────────
    '/tiers': {
      get: {
        tags: ['Membership Tiers'],
        summary: 'List all membership tiers',
        description: 'Returns all configured membership tiers. Open to all.',
        operationId: 'listTiers',
        responses: {
          '200': {
            description: 'List of membership tiers',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/MembershipTierResponse' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Membership Tiers'],
        summary: 'Create a membership tier',
        description: 'Creates a new membership level. **Admin only.**',
        operationId: 'createTier',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MembershipTierRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Tier created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/MembershipTierResponse' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } },
          },
          '401': {
            description: 'Not authenticated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
          '403': {
            description: 'Insufficient permissions',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
          '409': {
            description: 'Tier name already exists',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },

    // ── Disciplines ────────────────────────────
    '/disciplines': {
      get: {
        tags: ['Disciplines'],
        summary: 'List all disciplines',
        description: 'Returns all configured martial arts disciplines. Public access.',
        operationId: 'listDisciplines',
        responses: {
          '200': {
            description: 'List of disciplines',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/DisciplineResponse' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Disciplines'],
        summary: 'Create a discipline',
        description: 'Registers a new martial art discipline. **Admin only.**',
        operationId: 'createDiscipline',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/DisciplineRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Discipline created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/DisciplineResponse' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } },
          },
          '401': {
            description: 'Not authenticated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
          '403': {
            description: 'Insufficient permissions',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
          '409': {
            description: 'Discipline name already exists',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },

    // ── Classes ────────────────────────────────
    '/classes': {
      get: {
        tags: ['Classes'],
        summary: 'List all classes',
        description: 'Returns all class templates. Can be filtered by discipline, instructor, or status.',
        operationId: 'listClasses',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'disciplineId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'instructorId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'activeOnly', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: {
          '200': {
            description: 'List of classes',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ClassResponse' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Classes'],
        summary: 'Create a class template',
        description: 'Registers a new class with its recurrence rule. **Admin only.**',
        operationId: 'createClass',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ClassRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Class created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/ClassResponse' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation or business rule error (inactive discipline)',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
          '403': {
            description: 'Forbidden (not an admin or invalid instructor role)',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },

    // ── Sessions ───────────────────────────────
    '/sessions': {
      get: {
        tags: ['Sessions'],
        summary: 'List calendar sessions',
        description: 'Returns concrete class occurrences within a date range.',
        operationId: 'listSessions',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'classId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'fromDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'toDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: {
          '200': {
            description: 'List of sessions',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/SessionResponse' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/sessions/generate': {
      post: {
        tags: ['Sessions'],
        summary: 'Generate sessions from templates',
        description: 'Projects class templates into real calendar sessions for a date range. **Admin only.**',
        operationId: 'generateSessions',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/GenerateSessionsRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Sessions generated successfully',
          },
          '400': {
            description: 'Invalid date range',
          },
        },
      },
    },

    // ── Enrollments ────────────────────────────
    '/enrollments': {
      post: {
        tags: ['Enrollments'],
        summary: 'Enroll in a session',
        description: 'Registers the authenticated user for a specific session. Validates tier and capacity.',
        operationId: 'enroll',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EnrollmentRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Enrolled successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/EnrollmentResponse' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Session full, already enrolled, or insufficient tokens',
          },
          '403': {
            description: 'Membership tier too low',
          },
        },
      },
    },
    '/enrollments/{id}': {
      delete: {
        tags: ['Enrollments'],
        summary: 'Cancel an enrollment',
        description: 'Cancels an existing enrollment and handles token refunds based on the class refund window.',
        operationId: 'cancelEnrollment',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Enrollment ID',
          },
        ],
        responses: {
          '200': {
            description: 'Enrollment cancelled successfully',
          },
          '400': {
            description: 'Already cancelled',
          },
          '401': {
            description: 'Unauthorized (not your enrollment)',
          },
          '404': {
            description: 'Enrollment not found',
          },
        },
      },
    },
  },
};
