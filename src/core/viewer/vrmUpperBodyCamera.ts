import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

/**
 * 根据 VRM/GLTF 场景世界包围盒设置相机与 OrbitControls，默认对准上半身（避免极角过大导致仰拍脚踝）。
 */
export function applyVrmUpperBodyFraming(
  model: THREE.Object3D,
  camera: THREE.PerspectiveCamera,
  controls: OrbitControlsImpl,
  compositionTargetDropRatio = 0
): void {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);

  if (!box.isEmpty() && Number.isFinite(size.y) && size.y > 1e-4) {
    const min = box.min;
    const max = box.max;
    const cx = (min.x + max.x) * 0.5;
    const cz = (min.z + max.z) * 0.5;

    // 注视点：靠近面部（从包围盒顶端下移约一头高的一小段），避免落在胸口导致头顶出画
    const targetY = max.y - size.y * 0.09;
    const target = new THREE.Vector3(cx, targetY, cz);

    // 略高于注视点、略后退，让头颈完整落在竖直视场内
    const eyeY = targetY + size.y * 0.055;
    const eyeZ = cz + Math.max(size.y * 0.62, size.z * 0.68, 0.82);
    const eye = new THREE.Vector3(cx, eyeY, eyeZ);

    camera.position.copy(eye);
    camera.updateProjectionMatrix();

    controls.target.copy(target);
    controls.minDistance = Math.max(0.35, size.y * 0.2);
    controls.maxDistance = Math.max(controls.minDistance + 0.2, size.y * 1.2);
    // φ < π/2：相机始终在目标水平面之上，禁止仰拍腿部
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = 1.38;
    controls.update();

    if (compositionTargetDropRatio > 0) {
      controls.target.y -= size.y * compositionTargetDropRatio;
      controls.update();
    }
    return;
  }

  // 包围盒无效时的保守默认（偏头颈高度）
  camera.position.set(0, 1.52, 1.75);
  camera.updateProjectionMatrix();
  controls.target.set(0, 1.55, 0);
  controls.minDistance = 0.5;
  controls.maxDistance = 2.4;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = 1.38;
  controls.update();
}
