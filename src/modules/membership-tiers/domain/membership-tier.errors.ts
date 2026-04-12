export class MembershipTierNotFoundError extends Error {
  constructor(id: string) {
    super(`Membership tier with ID ${id} not found`);
    this.name = 'MembershipTierNotFoundError';
  }
}

export class DuplicateMembershipTierNameError extends Error {
  constructor(name: string) {
    super(`Membership tier with name "${name}" already exists`);
    this.name = 'DuplicateMembershipTierNameError';
  }
}

export class MembershipTierInUseError extends Error {
  constructor(id: string) {
    super(`Membership tier with ID ${id} is currently in use and cannot be deleted`);
    this.name = 'MembershipTierInUseError';
  }
}
