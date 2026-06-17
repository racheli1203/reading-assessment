import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GameSessionsService } from './game-sessions.service';
import { AiAnalysisService } from './ai-analysis.service';
import { CreateGameSessionDto } from './dto/create-game-session.dto';
import { UpdateGameSessionDto } from './dto/update-game-session.dto';

@Controller('game-sessions')
@UseGuards(JwtAuthGuard)
export class GameSessionsController {
  constructor(
    private readonly service: GameSessionsService,
    private readonly aiAnalysisService: AiAnalysisService,
  ) {}

  @Post()
  create(@Body() dto: CreateGameSessionDto, @Request() req: any) {
    return this.service.create(dto, req.user.userId);
  }

  @Get()
  findAll(@Query('studentId') studentId: string, @Request() req: any) {
    return this.service.findAllByStudent(studentId, req.user.userId);
  }

  @Get('reports')
  findAllReports(@Request() req: any) {
    return this.service.findAllCompleted(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req: any) {
    return this.service.findOne(id, req.user.userId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGameSessionDto,
    @Request() req: any,
  ) {
    return this.service.update(id, dto, req.user.userId);
  }

  @Post(':id/complete')
  async complete(@Param('id', ParseUUIDPipe) id: string, @Request() req: any) {
    const session = await this.service.complete(id, req.user.userId);
    // Fire-and-forget — AI runs in background
    this.aiAnalysisService.triggerAnalysis(session);
    return session;
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @Request() req: any) {
    return this.service.remove(id, req.user.userId);
  }
}
