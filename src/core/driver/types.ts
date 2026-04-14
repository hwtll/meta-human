import type { BehaviorType, EmotionType, ExpressionType } from '../../store/digitalHumanStore';

export type VisemeName =
  | 'sil'
  | 'aa'
  | 'ih'
  | 'ou'
  | 'ee'
  | 'ff'
  | 'th'
  | 'kk'
  | 'pp';

export interface VisemeFrame {
  atMs: number;
  durationMs: number;
  weights: Partial<Record<VisemeName, number>>;
}

export interface EmotionFrame {
  emotion: EmotionType;
  expression: ExpressionType;
  intensity: number;
}

export interface ActionFrame {
  action: string;
  behavior: BehaviorType;
  priority: number;
  durationMs: number;
  createdAtMs: number;
}

export interface SyncMetrics {
  audioTimeMs: number;
  renderTimeMs: number;
  driftMs: number;
  queueLength: number;
  droppedFrames: number;
}

export interface DriveFrame {
  timestampMs: number;
  mouthOpen: number;
  speechEnergy: number;
  visemeWeights: Partial<Record<VisemeName, number>>;
  expression: ExpressionType;
  expressionIntensity: number;
  emotion: EmotionType;
  behavior: BehaviorType;
  action: string;
  sync: SyncMetrics;
}

export interface DriverInput {
  nowMs: number;
  isSpeaking: boolean;
  speechLevel: number;
  emotion: EmotionType;
  expression: ExpressionType;
  expressionIntensity: number;
  behavior: BehaviorType;
  action: string;
  viseme?: VisemeFrame | null;
  audioTimeMs?: number;
}

