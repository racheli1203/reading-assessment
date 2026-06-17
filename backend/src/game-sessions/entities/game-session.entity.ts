import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Student } from '../../students/entities/student.entity';
import { User } from '../../users/entities/user.entity';

export interface ItemResponse {
  itemId: string;
  displayValue: string;
  responseTimeMs: number;
  isCorrect: boolean;
  isSelfCorrected: boolean;
  interactionMode: 'student_choice' | 'teacher_marked';
  studentAnswer?: string;
  errorType?: string | null;
  level?: 'naming' | 'recognition';
  readingStrategy?: 'decoding' | 'pattern' | null;
  teacherNotes?: string;
}

export interface BoardResult {
  boardIndex: number;
  boardLabel: string;
  items: ItemResponse[];
  completedAt: string;
  wasSkipped: boolean;
}

export interface PhaseNotes {
  readingStrategy?: 'decoding' | 'pattern' | 'both' | null;
  notes?: string;
}

export interface SessionObservations {
  cooperation?: 'high' | 'medium' | 'low';
  attentionSpan?: 'good' | 'reduced' | 'poor';
  distractibility?: 'minimal' | 'moderate' | 'high';
  generalNotes?: string;
}

export interface FormSummaryRow {
  topic: string;
  speed: 'מהיר' | 'בינוני' | 'איטי';
  accuracy: number;
  fluencyNote: string;
  decodingReading: boolean;
  patternReading: boolean;
  notes: string;
}

export interface FormSummary {
  foundationRows: FormSummaryRow[];
  durationMinutes: number;
  summaryText: string;
  recommendations: string[];
}

export interface LettersSessionData {
  board1Results?: BoardResult;
  board2Results?: BoardResult;
  phaseNotes?: PhaseNotes;
}

export interface CombinationsSessionData {
  startingBoardIndex: number;
  boardResults: BoardResult[];
  boardSequence: number[];
  phaseNotes?: PhaseNotes;
}

export interface NonsenseWordsSessionData {
  boardResults: BoardResult[];
  phaseNotes?: PhaseNotes;
}

export interface LettersAnalysis {
  accuracyPercent: number;
  avgResponseTimeMs: number;
  errorTypeBreakdown: Record<string, number>;
  fluencyRating: 'גבוהה' | 'בינונית' | 'נמוכה';
  pedagogicalConclusion: string;
}

export interface CombinationsAnalysis {
  accuracyPercent: number;
  vowelMasteryMap: Record<string, 'mastered' | 'partial' | 'not_mastered'>;
  avgResponseTimeMs: number;
  errorSource: string;
  comparisonToLetters: string;
}

export interface NonsenseWordsAnalysis {
  accuracyPercent: number;
  readingStrategyClassification: string;
  fluencyRating: string;
  errorTypes: Record<string, number>;
  boardByBoardProgression: string;
}

export interface IntegratedSummary {
  studentReadingProfile: string;
  strengths: string[];
  areasForImprovement: string[];
  recommendations: string;
}

export interface AiAnalysisResult {
  lettersAnalysis: LettersAnalysis | null;
  combinationsAnalysis: CombinationsAnalysis | null;
  nonsenseWordsAnalysis: NonsenseWordsAnalysis | null;
  integratedSummary: IntegratedSummary;
  formSummary?: FormSummary;
  generatedAt: string;
  modelUsed: string;
}

@Entity('game_sessions')
export class GameSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Student, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column()
  studentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'teacherId' })
  teacher: User;

  @Column({ nullable: true })
  teacherId: string;

  @Column({ type: 'date' })
  sessionDate: string;

  @Column({ default: 'in_progress' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  lettersData: LettersSessionData | null;

  @Column({ type: 'jsonb', nullable: true })
  combinationsData: CombinationsSessionData | null;

  @Column({ type: 'jsonb', nullable: true })
  nonsenseWordsData: NonsenseWordsSessionData | null;

  @Column({ type: 'jsonb', nullable: true })
  aiAnalysis: AiAnalysisResult | null;

  @Column({ type: 'jsonb', nullable: true })
  sessionObservations: SessionObservations | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
