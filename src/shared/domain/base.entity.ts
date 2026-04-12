import { v4 as uuidv4 } from 'uuid';

export abstract class BaseEntity<T> {
  readonly id: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  protected readonly props: T;

  protected constructor(props: T, id?: string, createdAt?: Date, updatedAt?: Date) {
    this.props = Object.freeze(props);
    this.id = id ?? uuidv4();
    this.createdAt = createdAt ?? new Date();
    this.updatedAt = updatedAt ?? new Date();
  }

  equals(other: BaseEntity<T>): boolean {
    return this.id === other.id;
  }
}
