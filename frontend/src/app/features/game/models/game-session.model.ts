export type InteractionMode = 'student_choice' | 'teacher_marked';
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned';
export type FluencyRating = 'גבוהה' | 'בינונית' | 'נמוכה';
export type VowelMastery = 'mastered' | 'partial' | 'not_mastered';

export interface ItemResponse {
  itemId: string;
  displayValue: string;
  responseTimeMs: number;
  isCorrect: boolean;
  isSelfCorrected: boolean;
  interactionMode: InteractionMode;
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
  fluencyRating: FluencyRating;
  pedagogicalConclusion: string;
}

export interface CombinationsAnalysis {
  accuracyPercent: number;
  vowelMasteryMap: Record<string, VowelMastery>;
  avgResponseTimeMs: number;
  errorSource: string;
  comparisonToLetters: string;
}

export interface NonsenseWordsAnalysis {
  accuracyPercent: number;
  readingStrategyClassification: string;
  fluencyRating: FluencyRating;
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

export interface StudentInfo {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  class?: { name: string };
}

export interface GameSession {
  id: string;
  studentId: string;
  teacherId: string | null;
  sessionDate: string;
  status: SessionStatus;
  lettersData: LettersSessionData | null;
  combinationsData: CombinationsSessionData | null;
  nonsenseWordsData: NonsenseWordsSessionData | null;
  aiAnalysis: AiAnalysisResult | null;
  sessionObservations: SessionObservations | null;
  student?: StudentInfo;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGameSessionDto {
  studentId: string;
  sessionDate: string;
}

export interface UpdateGameSessionDto {
  lettersData?: Partial<LettersSessionData>;
  combinationsData?: Partial<CombinationsSessionData>;
  nonsenseWordsData?: Partial<NonsenseWordsSessionData>;
  sessionObservations?: SessionObservations;
  status?: SessionStatus;
}
