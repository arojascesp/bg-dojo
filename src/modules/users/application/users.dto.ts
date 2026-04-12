export interface CreateUserDto {
  email: string;
  name: string;
  password: string;
  role: string;
  membershipTierId?: string;
}

export interface UserResponseDto {
  id: string;
  email: string;
  name: string;
  role: string;
  membershipTierId: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}
