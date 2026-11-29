/**
 * Simplified SM-2 spaced-repetition scheduler.
 *
 * Pure function: no I/O, no clock unless you pass one. Easy to unit test and to explain.
 *
 *   again -> relearn: reset streak, show again in 10 minutes, ease -0.20
 *   hard  -> grow interval slowly (x1.2), ease -0.15
 *   good  -> 1 day, then 3 days, then interval x ease
 *   easy  -> like good but x1.3 (and at least one day more), ease +0.15
 *
 * Ease never drops below 1.3, so a card you struggle with still eventually spaces out.
 */

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export interface CardState {
  /** Growth multiplier for the interval. New cards start at 2.5. */
  ease: number;
  /** Days until the next review. 0 = new or relearning. */
  intervalDays: number;
  /** Consecutive successful reviews. */
  repetitions: number;
}

export interface ScheduleResult extends CardState {
  dueAt: Date;
}

export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;
export const RELEARN_DELAY_MINUTES = 10;

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const newCardState = (): CardState => ({
  ease: DEFAULT_EASE,
  intervalDays: 0,
  repetitions: 0,
});

const clampEase = (ease: number) => Math.max(MIN_EASE, Math.round(ease * 100) / 100);

function goodInterval(state: CardState): number {
  if (state.repetitions === 0) return 1;
  if (state.repetitions === 1) return 3;
  return Math.max(state.intervalDays + 1, Math.round(state.intervalDays * state.ease));
}

export function schedule(state: CardState, rating: Rating, now: Date = new Date()): ScheduleResult {
  switch (rating) {
    case 'again':
      return {
        ease: clampEase(state.ease - 0.2),
        intervalDays: 0,
        repetitions: 0,
        dueAt: new Date(now.getTime() + RELEARN_DELAY_MINUTES * MINUTE_MS),
      };

    case 'hard': {
      const intervalDays = Math.max(1, Math.round(state.intervalDays * 1.2));
      return {
        ease: clampEase(state.ease - 0.15),
        intervalDays,
        repetitions: state.repetitions,
        dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
      };
    }

    case 'good': {
      const intervalDays = goodInterval(state);
      return {
        ease: state.ease,
        intervalDays,
        repetitions: state.repetitions + 1,
        dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
      };
    }

    case 'easy': {
      const base = goodInterval(state);
      const intervalDays = Math.max(base + 1, Math.round(base * 1.3));
      return {
        ease: clampEase(state.ease + 0.15),
        intervalDays,
        repetitions: state.repetitions + 1,
        dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
      };
    }
  }
}
