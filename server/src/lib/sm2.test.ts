import { describe, expect, it } from 'vitest';
import { MIN_EASE, newCardState, previewIntervals, schedule, type CardState } from './sm2.js';

const NOW = new Date('2026-12-01T09:00:00Z');
const daysFromNow = (d: number) => new Date(NOW.getTime() + d * 86_400_000);

describe('schedule (simplified SM-2)', () => {
  it('good on a new card: due tomorrow', () => {
    const r = schedule(newCardState(), 'good', NOW);
    expect(r.intervalDays).toBe(1);
    expect(r.repetitions).toBe(1);
    expect(r.ease).toBe(2.5);
    expect(r.dueAt).toEqual(daysFromNow(1));
  });

  it('good twice: 1 day then 3 days', () => {
    const first = schedule(newCardState(), 'good', NOW);
    const second = schedule(first, 'good', NOW);
    expect(second.intervalDays).toBe(3);
    expect(second.repetitions).toBe(2);
  });

  it('good after the learning steps multiplies by ease', () => {
    const state: CardState = { ease: 2.5, intervalDays: 3, repetitions: 2 };
    expect(schedule(state, 'good', NOW).intervalDays).toBe(8); // round(3 * 2.5)
  });

  it('again resets the streak, lowers ease and comes back in 10 minutes', () => {
    const state: CardState = { ease: 2.5, intervalDays: 20, repetitions: 5 };
    const r = schedule(state, 'again', NOW);
    expect(r.repetitions).toBe(0);
    expect(r.intervalDays).toBe(0);
    expect(r.ease).toBe(2.3);
    expect(r.dueAt).toEqual(new Date(NOW.getTime() + 10 * 60_000));
  });

  it('hard grows the interval slowly and keeps the streak', () => {
    const state: CardState = { ease: 2.5, intervalDays: 10, repetitions: 4 };
    const r = schedule(state, 'hard', NOW);
    expect(r.intervalDays).toBe(12);
    expect(r.repetitions).toBe(4);
    expect(r.ease).toBe(2.35);
  });

  it('hard on a new card is at least one day', () => {
    expect(schedule(newCardState(), 'hard', NOW).intervalDays).toBe(1);
  });

  it('easy beats good and raises ease', () => {
    const state: CardState = { ease: 2.5, intervalDays: 3, repetitions: 2 };
    const good = schedule(state, 'good', NOW);
    const easy = schedule(state, 'easy', NOW);
    expect(easy.intervalDays).toBeGreaterThan(good.intervalDays);
    expect(easy.ease).toBe(2.65);
  });

  it('ease never drops below the minimum', () => {
    let state: CardState = newCardState();
    for (let i = 0; i < 20; i++) state = schedule(state, 'again', NOW);
    expect(state.ease).toBe(MIN_EASE);
  });

  it('intervals always grow on repeated good answers', () => {
    let state: CardState = newCardState();
    let previous = 0;
    for (let i = 0; i < 8; i++) {
      state = schedule(state, 'good', NOW);
      expect(state.intervalDays).toBeGreaterThan(previous);
      previous = state.intervalDays;
    }
  });

  it('previews the next interval for every rating', () => {
    const state: CardState = { ease: 2.5, intervalDays: 3, repetitions: 2 };
    expect(previewIntervals(state)).toEqual({ again: 0, hard: 4, good: 8, easy: 10 });
  });
});
