import { IClassRepository } from '../../domain/class.repository.js';
import { IDisciplineRepository } from '../../../disciplines/domain/discipline.repository.js';
import { IUserRepository } from '../../../users/domain/user.repository.js';
import { RecurrenceRule } from '../../domain/class.entity.js';
import { ClassNotFoundError, InvalidInstructorRoleError, InactiveDisciplineError } from '../../domain/class.errors.js';
import { UpdateClassDto, ClassResponseDto } from '../classes.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';
import { DisciplineNotFoundError } from '../../../disciplines/domain/discipline.errors.js';

export class UpdateClassUseCase {
  constructor(
    private readonly classRepo: IClassRepository,
    private readonly disciplineRepo: IDisciplineRepository,
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(id: string, dto: UpdateClassDto): Promise<Result<ClassResponseDto, Error>> {
    // 1. Load existing class
    const existing = await this.classRepo.findById(id);
    if (!existing) return Err(new ClassNotFoundError(id));

    // 2. Validate new discipline if provided
    if (dto.disciplineId && dto.disciplineId !== existing.disciplineId) {
      const discipline = await this.disciplineRepo.findById(dto.disciplineId);
      if (!discipline) return Err(new DisciplineNotFoundError(dto.disciplineId));
      if (!discipline.isActive) return Err(new InactiveDisciplineError(dto.disciplineId));
    }

    // 3. Validate new instructor if provided
    if (dto.instructorId && dto.instructorId !== existing.instructorId) {
      const instructor = await this.userRepo.findById(dto.instructorId);
      if (!instructor) return Err(new Error('Instructor not found'));
      if (instructor.role === 'MEMBER') return Err(new InvalidInstructorRoleError(dto.instructorId));
    }

    // 4. Build recurrence rule (null = remove, undefined = keep existing)
    let recurrenceRule = existing.recurrenceRule;
    if (dto.recurrence === null) {
      recurrenceRule = null;
    } else if (dto.recurrence !== undefined) {
      recurrenceRule = RecurrenceRule.create({
        frequency: dto.recurrence.frequency,
        daysOfWeek: dto.recurrence.daysOfWeek,
        startDate: new Date(dto.recurrence.startDate),
        endDate: dto.recurrence.endDate ? new Date(dto.recurrence.endDate) : null,
        duration: dto.recurrence.duration,
      });
    }

    // 5. Apply updates via entity method
    const updated = existing.update({
      title: dto.title ?? existing.title,
      disciplineId: dto.disciplineId ?? existing.disciplineId,
      instructorId: dto.instructorId ?? existing.instructorId,
      capacity: dto.capacity ?? existing.capacity,
      minMembershipTierId: dto.minMembershipTierId !== undefined ? dto.minMembershipTierId : existing.minMembershipTierId,
      classType: dto.classType ?? existing.classType,
      isActive: dto.isActive !== undefined ? dto.isActive : existing.isActive,
      location: dto.location !== undefined ? dto.location : existing.location,
      notes: dto.notes !== undefined ? dto.notes : existing.notes,
      recurrenceRule,
    });

    await this.classRepo.update(updated);

    return Ok({
      id: updated.id,
      title: updated.title,
      disciplineId: updated.disciplineId,
      instructorId: updated.instructorId,
      capacity: updated.capacity,
      minMembershipTierId: updated.minMembershipTierId,
      classType: updated.classType,
      isActive: updated.isActive,
      location: updated.location,
      notes: updated.notes,
      createdBy: updated.createdBy,
      recurrence: updated.recurrenceRule ? {
        frequency: updated.recurrenceRule.frequency,
        daysOfWeek: updated.recurrenceRule.daysOfWeek,
        startDate: updated.recurrenceRule.startDate.toISOString(),
        endDate: updated.recurrenceRule.endDate?.toISOString(),
        duration: updated.recurrenceRule.duration,
      } : null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    });
  }
}
