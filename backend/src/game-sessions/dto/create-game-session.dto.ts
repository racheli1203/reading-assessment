import { IsDateString, IsUUID } from 'class-validator';

export class CreateGameSessionDto {
  @IsUUID()
  studentId: string;

  @IsDateString()
  sessionDate: string;
}
