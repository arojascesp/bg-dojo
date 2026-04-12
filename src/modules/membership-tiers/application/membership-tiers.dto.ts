export interface CreateMembershipTierDto {
  name: string;
  level: number;
  description?: string;
}

export interface UpdateMembershipTierDto {
  name?: string;
  level?: number;
  description?: string | null;
}

export interface MembershipTierResponseDto {
  id: string;
  name: string;
  level: number;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}
