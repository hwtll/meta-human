import type { DriveFrame, DriverInput, VisemeFrame } from './types';

export interface BehaviorDriverOptions {
  attack: number;
  release: number;
  visemeAlpha: number;
}

const DEFAULT_OPTIONS: BehaviorDriverOptions = {
  attack: 0.45,
  release: 0.15,
  visemeAlpha: 0.75,
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function getPrimaryVisemeEnergy(viseme: VisemeFrame | null | undefined): number {
  if (!viseme) return 0;
  let max = 0;
  for (const weight of Object.values(viseme.weights)) {
    if (typeof weight === 'number' && weight > max) {
      max = weight;
    }
  }
  return clamp01(max);
}

export class BehaviorDriver {
  private readonly options: BehaviorDriverOptions;
  private lastMouthOpen = 0;
  private droppedFrames = 0;

  constructor(options: Partial<BehaviorDriverOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  reset(): void {
    this.lastMouthOpen = 0;
    this.droppedFrames = 0;
  }

  getDroppedFrames(): number {
    return this.droppedFrames;
  }

  compose(input: DriverInput, queueLength: number): DriveFrame {
    const speechLevel = clamp01(input.isSpeaking ? input.speechLevel : 0);
    const visemeEnergy = getPrimaryVisemeEnergy(input.viseme);
    const hasViseme = visemeEnergy > 0.0001;
    const alpha = hasViseme ? this.options.visemeAlpha : 0;
    const rawMouthOpen = clamp01(alpha * visemeEnergy + (1 - alpha) * speechLevel);
    const smoothing = rawMouthOpen > this.lastMouthOpen ? this.options.attack : this.options.release;
    const mouthOpen = clamp01(this.lastMouthOpen + (rawMouthOpen - this.lastMouthOpen) * smoothing);
    this.lastMouthOpen = mouthOpen;

    if (input.nowMs - (input.audioTimeMs ?? input.nowMs) > 150) {
      this.droppedFrames += 1;
    }

    return {
      timestampMs: input.nowMs,
      mouthOpen,
      speechEnergy: speechLevel,
      visemeWeights: input.viseme?.weights ?? {},
      expression: input.expression,
      expressionIntensity: clamp01(input.expressionIntensity),
      emotion: input.emotion,
      behavior: input.behavior,
      action: input.action,
      sync: {
        audioTimeMs: input.audioTimeMs ?? input.nowMs,
        renderTimeMs: input.nowMs,
        driftMs: input.nowMs - (input.audioTimeMs ?? input.nowMs),
        queueLength,
        droppedFrames: this.droppedFrames,
      },
    };
  }
}

