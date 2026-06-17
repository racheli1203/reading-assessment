import { IsIn, IsObject, IsOptional, IsString } from 'class-validator';
import {
  CombinationsSessionData,
  LettersSessionData,
  NonsenseWordsSessionData,
  SessionObservations,
} from '../entities/game-session.entity';

export class UpdateGameSessionDto {
  @IsOptional()
  @IsObject()
  lettersData?: Partial<LettersSessionData>;

  @IsOptional()
  @IsObject()
  combinationsData?: Partial<CombinationsSessionData>;

  @IsOptional()
  @IsObject()
  nonsenseWordsData?: Partial<NonsenseWordsSessionData>;

  @IsOptional()
  @IsObject()
  sessionObservations?: SessionObservations;

  @IsOptional()
  @IsIn(['in_progress', 'completed', 'abandoned'])
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
