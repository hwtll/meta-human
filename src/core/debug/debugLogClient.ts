export interface DebugLogPayload {
  category: 'drive-sync' | 'audio' | 'viseme' | 'action';
  ts: number;
  values: Record<string, number | string | boolean | null>;
}

const DEBUG_ENDPOINT = import.meta.env.VITE_CURSOR_DEBUG_ENDPOINT as string | undefined;
const SEND_INTERVAL_MS = 120;
let lastSentAt = 0;

export async function postDebugLog(payload: DebugLogPayload): Promise<void> {
  const now = Date.now();
  if (now - lastSentAt < SEND_INTERVAL_MS) {
    return;
  }
  lastSentAt = now;

  if (!DEBUG_ENDPOINT) {
    return;
  }

  try {
    await fetch(DEBUG_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // 调试上报不应影响主流程
  }
}

