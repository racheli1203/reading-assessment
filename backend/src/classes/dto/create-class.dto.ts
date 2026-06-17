import { IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClassDto {
  @ApiProperty({ example: "כיתה א'1" })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiPropertyOptional({ example: 'תשפ"ה' })
  @IsOptional()
  @IsString()
  schoolYear?: string;
}
