export interface GenerateSessionsDto {
  classId?: string;
  disciplineId?: string;
  fromDate: string; // ISO Date string
  toDate: string;   // ISO Date string
}

export interface SessionResponseDto {
  id: string;
  classId: string;
  instructorId: string;
  startTime: string;
  endTime: string;
  status: string;
  currentCapacity: number;
}
