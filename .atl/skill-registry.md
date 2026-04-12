# Skill Registry — bg-dojo

Generated: 2026-04-03

## Project Skills

| Skill | Trigger | Path |
|-------|---------|------|
| dojo-architecture | Any new file, feature, endpoint, migration, module scaffold | `.agents/skills/architecture/SKILL.md` |
| nodejs-ts-express-mysql2 | Writing/modifying TypeScript code | `.agents/skills/node/SKILL.md` |
| node-typescript | Writing/modifying TypeScript code | `.agents/skills/typescript/SKILL.md` |
| nodejs-best-practices | Node.js architecture decisions | `.agents/skills/nodejs-best-practices/SKILL.md` |
| mysql | Database interaction | `.agents/skills/mysql/SKILL.md` |
| zod | Zod schema definitions, safeParse, z.infer | `.agents/skills/zod/SKILL.md` |
| swagger-doc-creator | API documentation, swagger | `.agents/skills/swagger-doc-creator/SKILL.md` |

## Compact Rules

### dojo-architecture
- Modular monolith with hexagonal inspiration
- Dependency rule: infrastructure → application → domain
- domain/ imports ZERO external packages
- shared/ NEVER imports from modules
- DI wiring happens in *.router.ts only
- Follow the module checklist when adding new modules

### nodejs-ts-express-mysql2
- strict: true, module: Node16, .js extensions in imports
- Entities: private constructor + static create()/reconstitute()
- Use cases: one per file, returns Result<DTO, DomainError>
- Controllers: arrow functions, delegate to service
- Repos: parameterized queries via execute(), never query()
- Schemas: zod with z.object({ body/params/query })

### zod
- Use safeParse() for user input, not parse()
- Use z.infer for type derivation
- Use z.coerce for query/form data
- Provide custom error messages
- Export both schemas and inferred types
