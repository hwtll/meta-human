import { BehaviorDriver } from './behaviorDriver';
import type { ActionFrame, DriveFrame, DriverInput, VisemeFrame } from './types';

export interface SyncSchedulerOptions {
  maxQueueSize: number;
  actionConflictSet: Set<string>;
}

const DEFAULT_OPTIONS: SyncSchedulerOptions = {
  maxQueueSize: 8,
  actionConflictSet: new Set(['dance', 'wave', 'raiseHand']),
};

export class SyncScheduler {
  private readonly driver: BehaviorDriver;
  private readonly options: SyncSchedulerOptions;
  private actionQueue: ActionFrame[] = [];
  private visemeQueue: VisemeFrame[] = [];
  private activeAction: ActionFrame | null = null;

  constructor(driver = new BehaviorDriver(), options: Partial<SyncSchedulerOptions> = {}) {
    this.driver = driver;
    this.options = {
      maxQueueSize: options.maxQueueSize ?? DEFAULT_OPTIONS.maxQueueSize,
      actionConflictSet: options.actionConflictSet ?? DEFAULT_OPTIONS.actionConflictSet,
    };
  }

  reset(): void {
    this.actionQueue = [];
    this.visemeQueue = [];
    this.activeAction = null;
    this.driver.reset();
  }

  enqueueAction(action: ActionFrame): void {
    if (this.actionQueue.length >= this.options.maxQueueSize) {
      this.actionQueue.shift();
    }
    this.actionQueue.push(action);
  }

  enqueueViseme(frame: VisemeFrame): void {
    if (this.visemeQueue.length >= this.options.maxQueueSize * 3) {
      this.visemeQueue.shift();
    }
    this.visemeQueue.push(frame);
  }

  getQueueLength(): number {
    return this.actionQueue.length;
  }

  private pickAction(nowMs: number, isSpeaking: boolean): string {
    if (this.activeAction && nowMs - this.activeAction.createdAtMs > this.activeAction.durationMs) {
      this.activeAction = null;
    }
    if (this.activeAction) {
      return this.activeAction.action;
    }

    while (this.actionQueue.length > 0) {
      const next = this.actionQueue.shift()!;
      if (isSpeaking && this.options.actionConflictSet.has(next.action)) {
        continue;
      }
      this.activeAction = next;
      return next.action;
    }
    return 'idle';
  }

  private pickViseme(nowMs: number): VisemeFrame | null {
    while (this.visemeQueue.length > 0) {
      const candidate = this.visemeQueue[0];
      if (candidate.atMs + candidate.durationMs < nowMs - 120) {
        this.visemeQueue.shift();
        continue;
      }
      if (candidate.atMs <= nowMs + 40) {
        return this.visemeQueue.shift() ?? null;
      }
      break;
    }
    return null;
  }

  tick(input: Omit<DriverInput, 'viseme' | 'action'>): DriveFrame {
    const viseme = this.pickViseme(input.nowMs);
    const action = this.pickAction(input.nowMs, input.isSpeaking);
    return this.driver.compose({ ...input, viseme, action }, this.getQueueLength());
  }
}

