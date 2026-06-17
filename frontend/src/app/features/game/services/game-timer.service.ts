import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, interval, Subscription } from 'rxjs';

@Injectable()
export class GameTimerService implements OnDestroy {
  private readonly _elapsed$ = new BehaviorSubject<number>(0);
  readonly elapsed$ = this._elapsed$.asObservable();

  private startedAt = 0;
  private sub: Subscription | null = null;

  start(): void {
    this.reset();
    this.startedAt = Date.now();
    this.sub = interval(50).subscribe(() => {
      this._elapsed$.next(Date.now() - this.startedAt);
    });
  }

  pause(): number {
    if (!this.sub) return this._elapsed$.value;
    const elapsed = Date.now() - this.startedAt;
    this.sub.unsubscribe();
    this.sub = null;
    this._elapsed$.next(elapsed);
    return elapsed;
  }

  stop(): number {
    if (!this.sub) return this._elapsed$.value; // already paused — return stored value
    const elapsed = Date.now() - this.startedAt;
    this.sub.unsubscribe();
    this.sub = null;
    this._elapsed$.next(elapsed);
    return elapsed;
  }

  reset(): void {
    this.sub?.unsubscribe();
    this.sub = null;
    this._elapsed$.next(0);
    this.startedAt = 0;
  }

  ngOnDestroy(): void {
    this.reset();
  }
}
