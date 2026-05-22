import { IClassRepository } from '../../domain/class.repository.js';
import { IDisciplineRepository } from '../../../disciplines/domain/discipline.repository.js';
import { IUserRepository } from '../../../users/domain/user.repository.js';
import { Class, RecurrenceRule } from '../../domain/class.entity.js';
import { ClassType } from '../../domain/class.types.js';
import { InactiveDisciplineError, InvalidInstructorRoleError } from '../../domain/class.errors.js';
import { CreateClassDto, ClassResponseDto } from '../classes.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';
import { DisciplineNotFoundError } from '../../../disciplines/domain/discipline.errors.js';

export class CreateClassUseCase {
  constructor(
    private readonly classRepo: IClassRepository,
    private readonly disciplineRepo: IDisciplineRepository,
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(dto: CreateClassDto): Promise<Result<ClassResponseDto, Error>> {
    // 1. Validate Discipline
    const discipline = await this.disciplineRepo.findById(dto.disciplineId);
    if (!discipline) return Err(new DisciplineNotFoundError(dto.disciplineId));
    if (!discipline.isActive) return Err(new InactiveDisciplineError(dto.disciplineId));

    // 2. Validate Instructor Role
    const instructor = await this.userRepo.findById(dto.instructorId);
    if (!instructor) return Err(new Error('Instructor not found'));
    if (instructor.role === 'MEMBER') return Err(new InvalidInstructorRoleError(dto.instructorId));

    // 3. Create Entities
    let recurrence: RecurrenceRule | null = null;
    if (dto.recurrence) {
      recurrence = RecurrenceRule.create({
        frequency: dto.recurrence.frequency,
        daysOfWeek: dto.recurrence.daysOfWeek,
        startDate: new Date(dto.recurrence.startDate),
        endDate: dto.recurrence.endDate ? new Date(dto.recurrence.endDate) : null,
        duration: dto.recurrence.duration,
      });
    }

    const classEntity = Class.create({
      title: dto.title,
      disciplineId: dto.disciplineId,
      instructorId: dto.instructorId,
      capacity: dto.capacity,
      minMembershipTierId: dto.minMembershipTierId ?? null,
      classType: dto.classType ?? ClassType.REGULAR,
      location: dto.location ?? null,
      notes: dto.notes ?? null,
      createdBy: dto.createdBy,
      recurrenceRule: recurrence,
    });

    await this.classRepo.save(classEntity);

    return Ok({
      id: classEntity.id,
      title: classEntity.title,
      disciplineId: classEntity.disciplineId,
      instructorId: classEntity.instructorId,
      capacity: classEntity.capacity,
      minMembershipTierId: classEntity.minMembershipTierId,
      classType: classEntity.classType,
      isActive: classEntity.isActive,
      location: classEntity.location,
      notes: classEntity.notes,
      createdBy: classEntity.createdBy,
      recurrence: recurrence ? {
        frequency: recurrence.frequency,
        daysOfWeek: recurrence.daysOfWeek,
        startDate: recurrence.startDate.toISOString(),
        endDate: recurrence.endDate?.toISOString(),
        duration: recurrence.duration,
      } : null,
      createdAt: classEntity.createdAt.toISOString(),
      updatedAt: classEntity.updatedAt.toISOString(),
    });
  }
}
