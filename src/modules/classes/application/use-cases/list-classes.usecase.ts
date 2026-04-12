import { IClassRepository } from '../../domain/class.repository.js';
import { ClassResponseDto } from '../classes.dto.js';
import { Result, Ok } from '../../../../shared/domain/result.js';

export class ListClassesUseCase {
  constructor(private readonly classRepo: IClassRepository) {}

  async execute(filters?: { disciplineId?: string; instructorId?: string; activeOnly?: boolean }): Promise<Result<ClassResponseDto[], never>> {
    const classes = await this.classRepo.findAll(filters);

    const data = classes.map((c) => ({
      id: c.id,
      title: c.title,
      disciplineId: c.disciplineId,
      instructorId: c.instructorId,
      capacity: c.capacity,
      minMembershipTierId: c.minMembershipTierId,
      classType: c.classType,
      isActive: c.isActive,
      location: c.location,
      notes: c.notes,
      createdBy: c.createdBy,
      recurrence: c.recurrenceRule ? {
        frequency: c.recurrenceRule.frequency,
        daysOfWeek: c.recurrenceRule.daysOfWeek,
        startTime: c.recurrenceRule.startTime,
        durationMinutes: c.recurrenceRule.durationMinutes,
        startDate: c.recurrenceRule.startDate.toISOString(),
        endDate: c.recurrenceRule.endDate?.toISOString(),
      } : null,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));

    return Ok(data);
  }
}
