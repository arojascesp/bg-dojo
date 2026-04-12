import { BaseEntity } from '../../../shared/domain/base.entity.js';

export enum EnrollmentStatus {
  ENROLLED = 'ENROLLED',
  CANCELLED = 'CANCELLED',
  ATTENDED = 'ATTENDED',
}

interface EnrollmentProps {
  userId: string;
  sessionId: string;
  status: EnrollmentStatus;
  enrolledAt: Date;
  tokenRefunded: boolean;
}

export class Enrollment extends BaseEntity<EnrollmentProps> {
  get userId(): string { return this.props.userId; }
  get sessionId(): string { return this.props.sessionId; }
  get status(): EnrollmentStatus { return this.props.status; }
  get enrolledAt(): Date { return this.props.enrolledAt; }
  get tokenRefunded(): boolean { return this.props.tokenRefunded; }

  static create(props: { userId: string; sessionId: string }): Enrollment {
    return new Enrollment({
      ...props,
      status: EnrollmentStatus.ENROLLED,
      enrolledAt: new Date(),
      tokenRefunded: false,
    });
  }

  static reconstitute(id: string, props: EnrollmentProps, createdAt: Date, updatedAt: Date): Enrollment {
    return new Enrollment(props, id, createdAt, updatedAt);
  }

  cancel(refunded: boolean): void {
    this.props.status = EnrollmentStatus.CANCELLED;
    this.props.tokenRefunded = refunded;
  }
}
