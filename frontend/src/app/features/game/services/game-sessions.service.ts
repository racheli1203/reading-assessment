import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  GameSession,
  CreateGameSessionDto,
  UpdateGameSessionDto,
} from '../models/game-session.model';

@Injectable({ providedIn: 'root' })
export class GameSessionsService {
  private readonly API = '/api/game-sessions';

  constructor(private http: HttpClient) {}

  create(dto: CreateGameSessionDto): Observable<GameSession> {
    return this.http.post<GameSession>(this.API, dto);
  }

  findAll(studentId: string): Observable<GameSession[]> {
    return this.http.get<GameSession[]>(this.API, { params: { studentId } });
  }

  findOne(id: string): Observable<GameSession> {
    return this.http.get<GameSession>(`${this.API}/${id}`);
  }

  update(id: string, dto: UpdateGameSessionDto): Observable<GameSession> {
    return this.http.patch<GameSession>(`${this.API}/${id}`, dto);
  }

  complete(id: string): Observable<GameSession> {
    return this.http.post<GameSession>(`${this.API}/${id}/complete`, {});
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }

  findAllReports(): Observable<GameSession[]> {
    return this.http.get<GameSession[]>(`${this.API}/reports`);
  }
}
