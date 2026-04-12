import { BaseEntity } from '../../../shared/domain/base.entity.js';

interface MembershipTierProps {
  name: string;
  level: number;
  description: string | null;
  tokensPerRenewal: number;
  isUnlimited: boolean;
}

export class MembershipTier extends BaseEntity<MembershipTierProps> {
  get name(): string { return this.props.name; }
  get level(): number { return this.props.level; }
  get description(): string | null { return this.props.description; }
  get tokensPerRenewal(): number { return this.props.tokensPerRenewal; }
  get isUnlimited(): boolean { return this.props.isUnlimited; }

  static create(props: Omit<MembershipTierProps, 'tokensPerRenewal' | 'isUnlimited'> & Partial<Pick<MembershipTierProps, 'tokensPerRenewal' | 'isUnlimited'>>): MembershipTier {
    return new MembershipTier({
      ...props,
      tokensPerRenewal: props.tokensPerRenewal ?? 0,
      isUnlimited: props.isUnlimited ?? false,
    });
  }

  static reconstitute(id: string, props: MembershipTierProps, createdAt: Date, updatedAt: Date): MembershipTier {
    return new MembershipTier(props, id, createdAt, updatedAt);
  }

  update(props: Partial<MembershipTierProps>): MembershipTier {
    return MembershipTier.reconstitute(this.id, { ...this.props, ...props }, this.createdAt, new Date());
  }
}
