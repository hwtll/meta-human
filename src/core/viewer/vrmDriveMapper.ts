import type { VRM } from '@pixiv/three-vrm';
import type { DriveFrame } from '../driver/types';

function safeSetExpression(vrm: VRM, key: string, value: number): void {
  const manager = vrm.expressionManager;
  if (!manager) return;
  try {
    manager.setValue(key as any, Math.max(0, Math.min(1, value)));
  } catch {
    // 部分模型不含该表达式，忽略即可
  }
}

export function applyDriveFrameToVRM(vrm: VRM, frame: DriveFrame): void {
  safeSetExpression(vrm, 'aa', frame.mouthOpen);
  safeSetExpression(vrm, 'oh', Math.max(0, frame.mouthOpen * 0.65));
  safeSetExpression(vrm, 'ih', Math.max(0, frame.mouthOpen * 0.35));

  // 说话时减弱情绪表达，避免口型与表情冲突导致面部抖动
  const emotionScale = frame.speechEnergy > 0.2 ? 0.7 : 1;
  const baseEmotionWeight = Math.max(0, Math.min(1, frame.expressionIntensity * emotionScale));
  safeSetExpression(vrm, frame.expression, baseEmotionWeight);

  for (const [viseme, weight] of Object.entries(frame.visemeWeights)) {
    if (typeof weight === 'number') {
      safeSetExpression(vrm, viseme, weight);
    }
  }

  vrm.expressionManager?.update();
}

