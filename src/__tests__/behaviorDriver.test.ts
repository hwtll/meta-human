import { describe, expect, it } from 'vitest';
import { BehaviorDriver } from '../core/driver/behaviorDriver';

describe('BehaviorDriver', () => {
  it('falls back to speech level when viseme missing', () => {
    const driver = new BehaviorDriver();
    const frame = driver.compose(
      {
        nowMs: 1000,
        isSpeaking: true,
        speechLevel: 0.8,
        emotion: 'neutral',
        expression: 'neutral',
        expressionIntensity: 1,
        behavior: 'speaking',
        action: 'idle',
        audioTimeMs: 950,
      },
      0,
    );
    expect(frame.mouthOpen).toBeGreaterThan(0.1);
    expect(frame.sync.driftMs).toBe(50);
  });

  it('prioritizes viseme energy over speech level', () => {
    const driver = new BehaviorDriver({ visemeAlpha: 1 });
    const frame = driver.compose(
      {
        nowMs: 1000,
        isSpeaking: true,
        speechLevel: 0.1,
        emotion: 'happy',
        expression: 'smile',
        expressionIntensity: 0.8,
        behavior: 'speaking',
        action: 'idle',
        viseme: {
          atMs: 980,
          durationMs: 120,
          weights: { aa: 0.9 },
        },
      },
      1,
    );
    expect(frame.mouthOpen).toBeGreaterThan(0.3);
    expect(frame.visemeWeights.aa).toBe(0.9);
  });
});

