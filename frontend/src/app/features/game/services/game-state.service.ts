import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import {
  GameSession,
  ItemResponse,
  BoardResult,
  LettersSessionData,
  CombinationsSessionData,
  NonsenseWordsSessionData,
  PhaseNotes,
  SessionObservations,
} from '../models/game-session.model';
import { GameSessionsService } from './game-sessions.service';

@Injectable()
export class GameStateService implements OnDestroy {
  private readonly _session$ = new BehaviorSubject<GameSession | null>(null);
  readonly session$ = this._session$.asObservable();

  private currentItemStartedAt = 0;
  private pendingResponses: ItemResponse[] = [];

  constructor(private readonly sessions: GameSessionsService) {}

  get session(): GameSession | null {
    return this._session$.value;
  }

  setSession(session: GameSession): void {
    this._session$.next(session);
  }

  startItem(): void {
    this.currentItemStartedAt = Date.now();
  }

  recordResponse(partial: Omit<ItemResponse, 'responseTimeMs'>): void {
    const responseTimeMs = this.currentItemStartedAt
      ? Date.now() - this.currentItemStartedAt
      : 0;
    this.pendingResponses.push({ ...partial, responseTimeMs });
  }

  getPendingResponses(): ItemResponse[] {
    return [...this.pendingResponses];
  }

  addFullResponse(r: ItemResponse): void {
    this.pendingResponses.push(r);
  }

  clearPending(): void {
    this.pendingResponses = [];
  }

  async flushLettersBoard1(
    boardIndex: number,
    boardLabel: string,
    wasSkipped = false,
  ): Promise<void> {
    const items = this.getPendingResponses();
    this.clearPending();
    const board: BoardResult = {
      boardIndex,
      boardLabel,
      items,
      completedAt: new Date().toISOString(),
      wasSkipped,
    };
    const existing = this.session?.lettersData ?? {};
    await this.patch({ lettersData: { ...existing, board1Results: board } });
  }

  async flushLettersBoard2(
    boardIndex: number,
    boardLabel: string,
    wasSkipped = false,
  ): Promise<void> {
    const items = this.getPendingResponses();
    this.clearPending();
    const board: BoardResult = {
      boardIndex,
      boardLabel,
      items,
      completedAt: new Date().toISOString(),
      wasSkipped,
    };
    const existing = this.session?.lettersData ?? {};
    await this.patch({ lettersData: { ...existing, board2Results: board } });
  }

  async flushCombinationsBoard(
    board: BoardResult,
    startingBoardIndex: number,
    allBoards: BoardResult[],
    boardSequence: number[],
  ): Promise<void> {
    const combinationsData: CombinationsSessionData = {
      startingBoardIndex,
      boardResults: allBoards,
      boardSequence,
    };
    await this.patch({ combinationsData });
  }

  async flushNonsenseWordsBoard(allBoards: BoardResult[]): Promise<void> {
    const nonsenseWordsData: NonsenseWordsSessionData = {
      boardResults: allBoards,
    };
    await this.patch({ nonsenseWordsData });
  }

  async saveLettersPhaseNotes(notes: PhaseNotes): Promise<void> {
    const existing = this.session?.lettersData ?? {};
    await this.patch({ lettersData: { ...existing, phaseNotes: notes } });
  }

  async saveCombinationsPhaseNotes(notes: PhaseNotes): Promise<void> {
    const existing = this.session?.combinationsData ?? { startingBoardIndex: 0, boardResults: [], boardSequence: [] };
    await this.patch({ combinationsData: { ...existing, phaseNotes: notes } });
  }

  async saveNonsenseWordsPhaseNotes(notes: PhaseNotes): Promise<void> {
    const existing = this.session?.nonsenseWordsData ?? { boardResults: [] };
    await this.patch({ nonsenseWordsData: { ...existing, phaseNotes: notes } });
  }

  async saveSessionObservations(obs: SessionObservations): Promise<void> {
    await this.patch({ sessionObservations: obs });
  }

  async completeSession(): Promise<GameSession> {
    const sessionId = this.session!.id;
    const completed = await firstValueFrom(this.sessions.complete(sessionId));
    this._session$.next(completed);
    return completed;
  }

  private async patch(
    partial: Partial<{
      lettersData: Partial<LettersSessionData>;
      combinationsData: Partial<CombinationsSessionData>;
      nonsenseWordsData: Partial<NonsenseWordsSessionData>;
      sessionObservations: SessionObservations;
    }>,
  ): Promise<void> {
    const sessionId = this.session!.id;
    const updated = await firstValueFrom(this.sessions.update(sessionId, partial));
    this._session$.next(updated);
  }

  ngOnDestroy(): void {
    this._session$.complete();
  }
}
