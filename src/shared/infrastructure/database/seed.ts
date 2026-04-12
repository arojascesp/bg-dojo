import bcrypt from 'bcryptjs';
import { pool } from './db.client.js';
import { MembershipTierRepositoryImpl } from '../../../modules/membership-tiers/infrastructure/persistence/membership-tier.repository.impl.js';
import { MembershipTier } from '../../../modules/membership-tiers/domain/membership-tier.entity.js';
import { UserRepositoryImpl } from '../../../modules/users/infrastructure/persistence/user.repository.impl.js';
import { User } from '../../../modules/users/domain/user.entity.js';
import { UserRole, UserStatus } from '../../../modules/users/domain/user.types.js';
import { DisciplineRepositoryImpl } from '../../../modules/disciplines/infrastructure/persistence/discipline.repository.impl.js';
import { Discipline } from '../../../modules/disciplines/domain/discipline.entity.js';

async function runSeed() {
  console.log('🌱 Iniciando script de poblado (Seed Data)...');
  
  try {
    console.log('🧹 Limpiando base de datos (Truncate)...');
    await pool.execute('SET FOREIGN_KEY_CHECKS = 0');
    // Si la DB recién empieza, algunas tablas pueden no estar ahí, pero el migrator se debió correr antes.
    await pool.execute('TRUNCATE TABLE enrollments');
    await pool.execute('TRUNCATE TABLE sessions');
    await pool.execute('TRUNCATE TABLE recurrence_rules');
    await pool.execute('TRUNCATE TABLE classes');
    await pool.execute('TRUNCATE TABLE disciplines');
    await pool.execute('TRUNCATE TABLE users');
    await pool.execute('TRUNCATE TABLE membership_tiers');
    await pool.execute('SET FOREIGN_KEY_CHECKS = 1');

    // ── 1. CREACIÓN DE MEMBRESÍAS ──
    console.log('🥋 Creando Tiers de Membresía...');
    const tierRepo = new MembershipTierRepositoryImpl(pool);
    
    // Bronce (Plan base, 4 tokens)
    const bronze = MembershipTier.create({ name: 'Bronce', level: 1, description: '4 clases al mes', tokensPerRenewal: 4, isUnlimited: false });
    // Plata (8 tokens)
    const silver = MembershipTier.create({ name: 'Plata', level: 2, description: '8 clases al mes', tokensPerRenewal: 8, isUnlimited: false });
    // Oro (Ilimitado)
    const gold = MembershipTier.create({ name: 'Oro', level: 3, description: 'Pase Libre a todo el Dojo', tokensPerRenewal: 0, isUnlimited: true });

    await tierRepo.save(bronze);
    await tierRepo.save(silver);
    await tierRepo.save(gold);

    // ── 2. CREACIÓN DE USUARIOS ──
    console.log('👥 Creando usuarios...');
    const userRepo = new UserRepositoryImpl(pool);
    const passHash = await bcrypt.hash('dojo2026', 12);

    const admin = User.create({
      email: 'admin@dojo.com',
      name: 'Gran Maestro Admin',
      passwordHash: passHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      isAbstract: false,
      membershipTierId: null, // Admin no requiere tier
    });

    const instructor = User.create({
      email: 'sensei@dojo.com',
      name: 'Señor Miyagi',
      passwordHash: passHash,
      role: UserRole.INSTRUCTOR,
      status: UserStatus.ACTIVE,
      isAbstract: false,
      membershipTierId: null,
    });

    const alumno = User.create({
      email: 'alumno@dojo.com',
      name: 'Daniel San',
      passwordHash: passHash,
      role: UserRole.MEMBER,
      status: UserStatus.ACTIVE,
      isAbstract: false,
      membershipTierId: silver.id, // Empieza con categoría Plata
    });
    
    // Le asignamos sus 8 tokens iniciales al pobre Daniel San
    alumno.addTokens(8, false);

    await userRepo.save(admin);
    await userRepo.save(instructor);
    await userRepo.save(alumno);

    // ── 3. CREACIÓN DE DISCIPLINAS ──
    console.log('🥊 Creando disciplinas...');
    const disciplineRepo = new DisciplineRepositoryImpl(pool);
    
    const bjj = Discipline.create({
      name: 'Brazilian Jiu-Jitsu',
      description: 'Arte marcial enfocada en agarres y combate en el suelo.'
    });

    const muayThai = Discipline.create({
      name: 'Muay Thai',
      description: 'El arte de las ocho extremidades. Golpes, codos, rodillas y patadas.'
    });

    const mma = Discipline.create({
      name: 'MMA',
      description: 'Artes Marciales Mixtas. Combate integral.'
    });

    await disciplineRepo.save(bjj);
    await disciplineRepo.save(muayThai);
    await disciplineRepo.save(mma);

    console.log('\n✅ ¡Seed completado exitosamente!');
    console.log('──────────────────────────────────────');
    console.log('Credenciales de prueba generadas:');
    console.log('- Admin: admin@dojo.com / dojo2026');
    console.log('- Sensei: sensei@dojo.com / dojo2026');
    console.log('- Alumno: alumno@dojo.com / dojo2026 (Plan Plata, 8 tokens)');
    console.log('──────────────────────────────────────\n');

  } catch (err) {
    console.error('❌ Error ejecutando el seed:', err);
  } finally {
    process.exit(0);
  }
}

runSeed();
