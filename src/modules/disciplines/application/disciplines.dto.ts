export interface CreateDisciplineDto {
  name: string;
  description?: string;
  tierId?: string;
}

export interface UpdateDisciplineDto {
  name?: string;
  description?: string | null;
  tierId?: string | null;
  isActive?: boolean;
}

export interface DisciplineResponseDto {
  id: string;
  name: string;
  description: string | null;
  tierId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
