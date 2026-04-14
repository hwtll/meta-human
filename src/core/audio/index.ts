import { useDigitalHumanStore } from '../../store/digitalHumanStore';
import { useChatSessionStore } from '../../store/chatSessionStore';
import { useSystemStore } from '../../store/systemStore';
import { TTSService, ASRService } from './audioService';
import type { TTSCallbacks, ASRStateAdapter } from './audioService';
import { enqueueVisemeFrame } from '../driver';

export { TTSService, ASRService } from './audioService';
export type {
  TTSConfig,
  ASRConfig,
  ASRCallbacks,
  TTSCallbacks,
  ASRStateAdapter,
} from './audioService';

/** Create TTS callbacks backed by the Zustand store. */
function createTTSCallbacks(): TTSCallbacks {
  return {
    onSpeakStart: () => {
      useDigitalHumanStore.getState().setSpeaking(true);
      useDigitalHumanStore.getState().setSpeechLevel(0.2);
      useDigitalHumanStore.getState().setBehavior('speaking');
      useDigitalHumanStore.getState().setAudioTimeMs(0);
    },
    onSpeakEnd: () => {
      useDigitalHumanStore.getState().setSpeaking(false);
      useDigitalHumanStore.getState().setSpeechLevel(0);
      useDigitalHumanStore.getState().setBehavior('idle');
    },
    onSpeechFrame: (level, audioTimeMs = 0) => {
      useDigitalHumanStore.getState().setSpeechLevel(level);
      useDigitalHumanStore.getState().setAudioTimeMs(audioTimeMs);
    },
    onSpeechBoundary: (audioTimeMs) => {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      enqueueVisemeFrame({
        atMs: nowMs,
        durationMs: 120,
        weights: { aa: 1, ih: 0.45 },
      });
      useDigitalHumanStore.getState().setAudioTimeMs(audioTimeMs);
    },
    onError: (msg) => {
      useSystemStore.getState().setError(msg);
    },
  };
}

/** Create an ASRStateAdapter backed by the Zustand store. */
function createASRStateAdapter(): ASRStateAdapter {
  return {
    setRecording: (r) => useDigitalHumanStore.getState().setRecording(r),
    setBehavior: (b) => useDigitalHumanStore.getState().setBehavior(b as any),
    setSpeaking: (s) => useDigitalHumanStore.getState().setSpeaking(s),
    setError: (m) => useSystemStore.getState().setError(m),
    setEmotion: (e) => useDigitalHumanStore.getState().setEmotion(e as any),
    setExpression: (x) => useDigitalHumanStore.getState().setExpression(x as any),
    setAnimation: (a) => useDigitalHumanStore.getState().setAnimation(a),
    play: () => useDigitalHumanStore.getState().play(),
    pause: () => useDigitalHumanStore.getState().pause(),
    reset: () => useDigitalHumanStore.getState().reset(),
    setMuted: (m) => useDigitalHumanStore.getState().setMuted(m),
    get isMuted() {
      return useDigitalHumanStore.getState().isMuted;
    },
    get sessionId() {
      return useChatSessionStore.getState().sessionId;
    },
    get currentBehavior() {
      return useDigitalHumanStore.getState().currentBehavior;
    },
  };
}

/** Pre-configured singleton TTS service using the default store callbacks. */
export const ttsService = new TTSService({}, createTTSCallbacks());

/** Pre-configured singleton ASR service using the default store adapter. */
export const asrService = new ASRService({}, createASRStateAdapter(), ttsService);
