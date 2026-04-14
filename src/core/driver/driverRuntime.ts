import { SyncScheduler } from './syncScheduler';
import type { ActionFrame, DriveFrame, VisemeFrame } from './types';
import { useDigitalHumanStore } from '../../store/digitalHumanStore';
import { postDebugLog } from '../debug/debugLogClient';

const scheduler = new SyncScheduler();

export function enqueueVisemeFrame(frame: VisemeFrame): void {
  scheduler.enqueueViseme(frame);
}

export function enqueueActionFrame(action: ActionFrame): void {
  scheduler.enqueueAction(action);
}

export function resetDriverRuntime(): void {
  scheduler.reset();
}

export function computeDriveFrame(nowMs: number): DriveFrame {
  const state = useDigitalHumanStore.getState();
  const frame = scheduler.tick({
    nowMs,
    isSpeaking: state.isSpeaking,
    speechLevel: state.speechLevel,
    emotion: state.currentEmotion,
    expression: state.currentExpression,
    expressionIntensity: state.expressionIntensity,
    behavior: state.currentBehavior,
    audioTimeMs: state.syncMetrics.audioTimeMs,
  });
  state.setDriveState(frame);
  state.setSyncMetrics(frame.sync);
  void postDebugLog({
    category: 'drive-sync',
    ts: frame.timestampMs,
    values: {
      mouthOpen: Number(frame.mouthOpen.toFixed(3)),
      speechEnergy: Number(frame.speechEnergy.toFixed(3)),
      driftMs: Number(frame.sync.driftMs.toFixed(2)),
      queueLength: frame.sync.queueLength,
      droppedFrames: frame.sync.droppedFrames,
      action: frame.action,
    },
  });
  return frame;
}

