import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSession } from './entities/game-session.entity';
import { GameSessionsController } from './game-sessions.controller';
import { GameSessionsService } from './game-sessions.service';
import { AiAnalysisService } from './ai-analysis.service';
import { StudentsModule } from '../students/students.module';

@Module({
  imports: [TypeOrmModule.forFeature([GameSession]), StudentsModule],
  controllers: [GameSessionsController],
  providers: [GameSessionsService, AiAnalysisService],
  exports: [GameSessionsService],
})
export class GameSessionsModule {}
