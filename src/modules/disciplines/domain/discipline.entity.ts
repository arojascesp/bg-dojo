import { BaseEntity } from '../../../shared/domain/base.entity.js';

interface DisciplineProps {
  name: string;
  description: string | null;
  isActive: boolean;
  tierId: string | null;
}

export class Discipline extends BaseEntity<DisciplineProps> {
  get name(): string { return this.props.name; }
  get description(): string | null { return this.props.description; }
  get isActive(): boolean { return this.props.isActive; }
  get tierId(): string | null { return this.props.tierId; }

  static create(props: { name: string; description?: string; tierId?: string }): Discipline {
    return new Discipline({
      name: props.name,
      description: props.description ?? null,
      isActive: true,
      tierId: props.tierId ?? null,
    });
  }

  static reconstitute(id: string, props: DisciplineProps, createdAt: Date, updatedAt: Date): Discipline {
    return new Discipline(props, id, createdAt, updatedAt);
  }

  update(props: Partial<Omit<DisciplineProps, 'isActive'>> & { isActive?: boolean }): Discipline {
    return Discipline.reconstitute(this.id, { ...this.props, ...props }, this.createdAt, new Date());
  }
}
