import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameSession } from './entities/game-session.entity';
import { StudentsService } from '../students/students.service';
import { CreateGameSessionDto } from './dto/create-game-session.dto';
import { UpdateGameSessionDto } from './dto/update-game-session.dto';

@Injectable()
export class GameSessionsService {
  constructor(
    @InjectRepository(GameSession)
    private readonly repo: Repository<GameSession>,
    private readonly studentsService: StudentsService,
  ) {}

  async create(dto: CreateGameSessionDto, teacherId: string): Promise<GameSession> {
    await this.studentsService.findOne(dto.studentId, teacherId);
    const session = this.repo.create({
      studentId: dto.studentId,
      teacherId,
      sessionDate: dto.sessionDate,
      status: 'in_progress',
    });
    return this.repo.save(session);
  }

  async findAllByStudent(studentId: string, teacherId: string): Promise<GameSession[]> {
    await this.studentsService.findOne(studentId, teacherId);
    return this.repo.find({
      where: { studentId },
      order: { createdAt: 'DESC' },
    });
  }

  async findAllCompleted(teacherId: string): Promise<GameSession[]> {
    return this.repo.find({
      where: { teacherId, status: 'completed' },
      relations: ['student', 'student.class'],
      order: { sessionDate: 'DESC' },
    });
  }

  async findOne(id: string, teacherId: string): Promise<GameSession> {
    const session = await this.repo.findOne({ where: { id }, relations: ['student', 'student.class'] });
    if (!session) throw new NotFoundException('הסשן לא נמצא');
    if (session.teacherId !== teacherId) throw new ForbiddenException();
    return session;
  }

  async update(id: string, dto: UpdateGameSessionDto, teacherId: string): Promise<GameSession> {
    const session = await this.findOne(id, teacherId);

    if (dto.lettersData !== undefined) {
      session.lettersData = { ...(session.lettersData ?? {}), ...dto.lettersData };
    }
    if (dto.combinationsData !== undefined) {
      session.combinationsData = { ...(session.combinationsData ?? {}), ...dto.combinationsData } as any;
    }
    if (dto.nonsenseWordsData !== undefined) {
      session.nonsenseWordsData = { ...(session.nonsenseWordsData ?? {}), ...dto.nonsenseWordsData } as any;
    }
    if (dto.sessionObservations !== undefined) {
      session.sessionObservations = dto.sessionObservations;
    }
    if (dto.status) session.status = dto.status;

    return this.repo.save(session);
  }

  async complete(id: string, teacherId: string): Promise<GameSession> {
    const session = await this.findOne(id, teacherId);
    session.status = 'completed';
    return this.repo.save(session);
  }

  async remove(id: string, teacherId: string): Promise<void> {
    const session = await this.findOne(id, teacherId);
    await this.repo.remove(session);
  }

  async saveAiAnalysis(id: string, analysis: GameSession['aiAnalysis']): Promise<void> {
    await this.repo.update(id, { aiAnalysis: analysis });
  }
}
