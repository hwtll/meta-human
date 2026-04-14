/**
 * 3D 取景与灯光预设：按模型 URL 选择布局，与具体加载器解耦。
 */

export interface ViewerSceneLayout {
  modelPosition: [number, number, number];
  modelScale: number;
  modelRotation: [number, number, number];
  /** 为 true 时由包围盒驱动相机（加载完成后应用），忽略下方固定 camera/orbit 数值 */
  useBoundingBoxFit: boolean;
  cameraFov: number;
  cameraPosition: [number, number, number];
  orbitTarget: [number, number, number];
  orbitMinDistance: number;
  orbitMaxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  lights: {
    ambient: number;
    spot: number;
    point: number;
  };
  /**
   * 仅 useBoundingBoxFit 时生效：取景后再把注视点沿世界 -Y 移动「身高×比例」，
   * 相机随之重算，角色在画面中会上移（解决只改 modelPosition 画面不变的问题）。
   */
  compositionTargetDropRatio: number;
  /** drei `<Environment preset>`，studio 很亮；warehouse/apartment 更暗 */
  environmentPreset:
    | 'apartment'
    | 'city'
    | 'dawn'
    | 'forest'
    | 'lobby'
    | 'night'
    | 'park'
    | 'studio'
    | 'sunset'
    | 'warehouse';
  /** WebGLRenderer.toneMappingExposure，<1 压暗整体（含 HDR 环境） */
  rendererToneMappingExposure: number;
  /** 背景粒子透明度，亮粒子会冲淡暗调 */
  sparklesOpacity: number;
}

const LAYOUT_GLTF_DEFAULT: ViewerSceneLayout = {
  modelPosition: [0, 0, 0],
  modelScale: 2,
  modelRotation: [0, Math.PI, 0],
  useBoundingBoxFit: false,
  cameraFov: 65,
  cameraPosition: [0, 0, 2],
  orbitTarget: [0, 0, 0],
  orbitMinDistance: 3,
  orbitMaxDistance: 10,
  minPolarAngle: Math.PI / 2.5,
  maxPolarAngle: Math.PI / 1.8,
  lights: {
    ambient: 0.5,
    spot: 1.35,
    point: 0.62,
  },
  compositionTargetDropRatio: 0,
  environmentPreset: 'studio',
  rendererToneMappingExposure: 1.45,
  sparklesOpacity: 0.24,
};

/** VRM：缩放/站位仍用手调；相机与极角在模型加载后由包围盒算法设定 */
const LAYOUT_VRM_UPPER_BODY: ViewerSceneLayout = {
  modelPosition: [0, 0, 0],
  modelScale: 2.45,
  modelRotation: [0, Math.PI, 0],
  useBoundingBoxFit: true,
  cameraFov: 46,
  cameraPosition: [0, 1.48, 1.72],
  orbitTarget: [0, 1.55, 0],
  orbitMinDistance: 0.45,
  orbitMaxDistance: 2.2,
  minPolarAngle: 0.12,
  maxPolarAngle: 1.38,
  lights: {
    ambient: 0.62,
    spot: 1.55,
    point: 0.72,
  },
  compositionTargetDropRatio: 0.09,
  environmentPreset: 'studio',
  rendererToneMappingExposure: 1.58,
  sparklesOpacity: 0.22,
};

export function getViewerSceneLayout(modelUrl?: string): ViewerSceneLayout {
  const path = modelUrl?.trim().toLowerCase() ?? '';
  if (path.endsWith('.vrm')) {
    return LAYOUT_VRM_UPPER_BODY;
  }
  return LAYOUT_GLTF_DEFAULT;
}
