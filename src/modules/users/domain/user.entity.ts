import { BaseEntity } from '../../../shared/domain/base.entity.js';
import { UserRole, UserStatus } from './user.types.js';

interface UserProps {
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  membershipTierId: string | null;
  isAbstract: boolean;
  status: UserStatus;
  tokenBalance: number;
  hasUnlimitedTokens: boolean;
  tokensExpireAt: Date | null;
}

export class User extends BaseEntity<UserProps> {
  get email(): string { return this.props.email; }
  get name(): string { return this.props.name; }
  get passwordHash(): string { return this.props.passwordHash; }
  get role(): UserRole { return this.props.role; }
  get membershipTierId(): string | null { return this.props.membershipTierId; }
  get isAbstract(): boolean { return this.props.isAbstract; }
  get status(): UserStatus { return this.props.status; }
  get tokenBalance(): number { return this.props.tokenBalance; }
  get hasUnlimitedTokens(): boolean { return this.props.hasUnlimitedTokens; }
  get tokensExpireAt(): Date | null { return this.props.tokensExpireAt; }

  static create(props: Omit<UserProps, 'tokenBalance' | 'hasUnlimitedTokens' | 'tokensExpireAt'>): User {
    return new User({
      ...props,
      tokenBalance: 0,
      hasUnlimitedTokens: false,
      tokensExpireAt: null,
    });
  }

  static reconstitute(id: string, props: UserProps, createdAt: Date, updatedAt: Date): User {
    return new User(props, id, createdAt, updatedAt);
  }

  hasValidTokens(): boolean {
    if (this.props.hasUnlimitedTokens) return true;
    if (this.props.tokenBalance <= 0) return false;
    if (this.props.tokensExpireAt && this.props.tokensExpireAt < new Date()) return false;
    return true;
  }

  consumeToken(): void {
    if (this.props.hasUnlimitedTokens) return;
    if (this.props.tokenBalance > 0) {
      this.props.tokenBalance--;
    }
  }

  refundToken(): void {
    if (this.props.hasUnlimitedTokens) return;
    this.props.tokenBalance++;
  }

  addTokens(amount: number, isUnlimited: boolean, hoursToLive: number = 24 * 30): void {
    this.props.hasUnlimitedTokens = isUnlimited;
    if (!isUnlimited) {
      this.props.tokenBalance += amount;
    }
    const expireDate = new Date();
    expireDate.setHours(expireDate.getHours() + hoursToLive);
    this.props.tokensExpireAt = expireDate;
  }
}
