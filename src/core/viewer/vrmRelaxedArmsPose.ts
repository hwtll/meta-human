import * as THREE from 'three';
import { VRMHumanBoneName, type VRMHumanoid, type VRMPose } from '@pixiv/three-vrm';

const _q = new THREE.Quaternion();

/** 相对 T-pose 的欧拉角（度）→ VRMPose 用四元数 [x,y,z,w] */
function rotDeg(x: number, y: number, z: number, order: THREE.EulerOrder = 'YXZ'): [number, number, number, number] {
  const euler = new THREE.Euler(
    THREE.MathUtils.degToRad(x),
    THREE.MathUtils.degToRad(y),
    THREE.MathUtils.degToRad(z),
    order
  );
  _q.setFromEuler(euler);
  return [_q.x, _q.y, _q.z, _q.w];
}

/**
 * 将上臂从前平举（T-pose）收回到身体两侧，前臂略屈，便于站立展示。
 * 使用 {@link VRMHumanoid#setNormalizedPose} 局部覆盖骨骼；缺失的骨骼会被忽略。
 */
function createBaseRelaxedPose(): VRMPose {
  return {
    [VRMHumanBoneName.LeftShoulder]: { rotation: rotDeg(0, 0, 10) },
    [VRMHumanBoneName.RightShoulder]: { rotation: rotDeg(0, 0, -10) },
    [VRMHumanBoneName.LeftUpperArm]: { rotation: rotDeg(6, -22, 56) },
    [VRMHumanBoneName.RightUpperArm]: { rotation: rotDeg(6, 22, -56) },
    [VRMHumanBoneName.LeftLowerArm]: { rotation: rotDeg(-38, 0, 8) },
    [VRMHumanBoneName.RightLowerArm]: { rotation: rotDeg(-38, 0, -8) },
  };
}

/**
 * 专门为 7217888439440695987.vrm 增加轻微躯干与手腕修正，让待机更自然。
 */
function createNaturalPoseFor7217888439440695987(): VRMPose {
  return {
    ...createBaseRelaxedPose(),
    [VRMHumanBoneName.UpperChest]: { rotation: rotDeg(2.5, 0, 0) },
    [VRMHumanBoneName.Chest]: { rotation: rotDeg(1.5, 0, 0) },
    [VRMHumanBoneName.Neck]: { rotation: rotDeg(-1.5, 0, 0) },
    [VRMHumanBoneName.LeftHand]: { rotation: rotDeg(0, 0, 10) },
    [VRMHumanBoneName.RightHand]: { rotation: rotDeg(0, 0, -10) },
  };
}

export function applyRelaxedArmsPose(humanoid: VRMHumanoid, modelUrl?: string): void {
  const normalizedPath = modelUrl?.trim().toLowerCase() ?? '';
  const pose =
    normalizedPath.endsWith('/vrm/7217888439440695987.vrm') ||
    normalizedPath.endsWith('7217888439440695987.vrm')
      ? createNaturalPoseFor7217888439440695987()
      : createBaseRelaxedPose();

  humanoid.setNormalizedPose(pose);
  humanoid.update();
}
