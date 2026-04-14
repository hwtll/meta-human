import { describe, expect, it } from 'vitest';
import { SyncScheduler } from '../core/driver/syncScheduler';

describe('SyncScheduler', () => {
  it('drops conflicting high action while speaking', () => {
    const scheduler = new SyncScheduler();
    scheduler.enqueueAction({
      action: 'dance',
      behavior: 'excited',
      priority: 10,
      durationMs: 2000,
      createdAtMs: 0,
    });

    const frame = scheduler.tick({
      nowMs: 100,
      isSpeaking: true,
      speechLevel: 0.5,
      emotion: 'neutral',
      expression: 'neutral',
      expressionIntensity: 1,
      behavior: 'speaking',
      audioTimeMs: 90,
    });

    expect(frame.action).toBe('idle');
  });

  it('consumes viseme frame around current time', () => {
    const scheduler = new SyncScheduler();
    scheduler.enqueueViseme({
      atMs: 200,
      durationMs: 100,
      weights: { aa: 0.8 },
    });

    const frame = scheduler.tick({
      nowMs: 210,
      isSpeaking: true,
      speechLevel: 0.2,
      emotion: 'neutral',
      expression: 'neutral',
      expressionIntensity: 0.8,
      behavior: 'speaking',
      audioTimeMs: 200,
    });

    expect(frame.visemeWeights.aa).toBe(0.8);
  });
});

