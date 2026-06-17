import { IsString, MinLength, IsOptional, IsDateString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({ example: 'יוסי' })
  @IsString()
  @MinLength(1)
  firstName: string;

  @ApiProperty({ example: 'כהן' })
  @IsString()
  @MinLength(1)
  lastName: string;

  @ApiProperty({ example: '123456789' })
  @IsString()
  studentId: string;

  @ApiPropertyOptional({ example: '2018-03-15' })
  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @ApiProperty()
  @IsUUID()
  classId: string;
}
