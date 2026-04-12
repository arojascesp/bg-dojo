import { 
  addDays, 
  isBefore, 
  isAfter, 
  parseISO, 
  format, 
  getDay, 
  addMinutes, 
  isSameDay 
} from 'date-fns';
import { ISessionRepository } from '../domain/session.repository.js';
import { IClassRepository } from '../../classes/domain/class.repository.js';
import { Session } from '../domain/session.entity.js';
import { DayOfWeek, RecurrenceFrequency } from '../../classes/domain/class.types.js';
import { GenerateSessionsDto } from './sessions.dto.js';

export class SessionGeneratorService {
  private readonly dayMap: Record<number, DayOfWeek> = {
    0: DayOfWeek.SUN,
    1: DayOfWeek.MON,
    2: DayOfWeek.TUE,
    3: DayOfWeek.WED,
    4: DayOfWeek.THU,
    5: DayOfWeek.FRI,
    6: DayOfWeek.SAT,
  };

  constructor(
    private readonly sessionRepo: ISessionRepository,
    private readonly classRepo: IClassRepository,
  ) {}

  async generate(dto: GenerateSessionsDto): Promise<number> {
    const fromDate = parseISO(dto.fromDate);
    const toDate = parseISO(dto.toDate);

    // 1. Get relevant classes
    const classes = await this.classRepo.findAll({
      disciplineId: dto.disciplineId,
      activeOnly: true,
    });

    const targetClasses = dto.classId 
      ? classes.filter(c => c.id === dto.classId)
      : classes;

    let generatedCount = 0;

    for (const classEntity of targetClasses) {
      if (!classEntity.recurrenceRule) continue;

      const rule = classEntity.recurrenceRule;
      let currentDate = new Date(fromDate);

      // Simple iteration through range
      while (isBefore(currentDate, toDate) || isSameDay(currentDate, toDate)) {
        // Validation 1: Rule Start Date
        if (isBefore(currentDate, rule.startDate)) {
          currentDate = addDays(currentDate, 1);
          continue;
        }

        // Validation 2: Rule End Date
        if (rule.endDate && isAfter(currentDate, rule.endDate)) {
          break;
        }

        // Validation 3: Frequency logic (Simplified for WEEKLY/DAILY)
        const dayName = this.dayMap[getDay(currentDate)];
        
        const isMatch = rule.frequency === RecurrenceFrequency.DAILY || 
                       (rule.frequency === RecurrenceFrequency.WEEKLY && rule.daysOfWeek.includes(dayName));

        if (isMatch) {
          const [hours, minutes] = rule.startTime.split(':').map(Number);
          
          const sessionStart = new Date(currentDate);
          sessionStart.setHours(hours, minutes, 0, 0);

          const sessionEnd = addMinutes(sessionStart, rule.durationMinutes);

          // Check for existing session (idempotency)
          const existing = await this.sessionRepo.findByClassAndTime(classEntity.id, sessionStart);
          
          if (!existing) {
            const session = Session.create({
              classId: classEntity.id,
              instructorId: classEntity.instructorId,
              startTime: sessionStart,
              endTime: sessionEnd,
            });

            await this.sessionRepo.save(session);
            generatedCount++;
          }
        }

        currentDate = addDays(currentDate, 1);
      }
    }

    return generatedCount;
  }
}
