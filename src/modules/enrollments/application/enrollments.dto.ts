export interface EnrollUserDto {
  userId: string;
  sessionId: string;
}

export interface EnrollmentResponseDto {
  id: string;
  userId: string;
  sessionId: string;
  status: string;
  enrolledAt: string;
}
