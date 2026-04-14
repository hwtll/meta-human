import React from 'react';
import { Activity, Wifi, WifiOff, RefreshCw, Settings, RotateCcw } from 'lucide-react';
import { useDigitalHumanStore } from '../store/digitalHumanStore';
import { useChatSessionStore } from '../store/chatSessionStore';
import { useSystemStore } from '../store/systemStore';

interface TopHUDProps {
  onToggleSettings: () => void;
  onReconnect: () => void;
  onNewSession: () => void;
}

export default function TopHUD({ onToggleSettings, onReconnect, onNewSession }: TopHUDProps) {
  const connectionStatus = useSystemStore((s) => s.connectionStatus);
  const chatTransportMode = useSystemStore((s) => s.chatTransportMode);
  const chatPerformance = useSystemStore((s) => s.chatPerformance);
  const currentBehavior = useDigitalHumanStore((s) => s.currentBehavior);
  const chatHistory = useChatSessionStore((s) => s.chatHistory);

  const transportLabel =
    chatTransportMode === 'websocket' ? 'WebSocket' : chatTransportMode === 'http' ? 'HTTP' : 'SSE';

  return (
    <div
      className="absolute top-0 left-0 w-full p-3 sm:p-6 z-20 flex justify-between items-start pointer-events-none"
      role="banner"
    >
      <div className="pointer-events-auto">
        <h1 className="text-lg sm:text-2xl font-light tracking-widest text-gray-700/90 flex items-center gap-3">
          <Activity className="w-5 h-5 text-orange-500 animate-pulse" />
          情感陪护虚拟数字人系统{' '}
          <span className="text-xs bg-orange-500/20 px-2 py-0.5 rounded text-orange-700 border border-orange-500/30">
            CORE 1.0
          </span>
        </h1>
        <div className="mt-2 flex space-x-4 text-xs font-mono">
          <span className="flex items-center gap-1">
            {connectionStatus === 'connected' ? (
              <>
                <Wifi className="w-3 h-3 text-green-600" />{' '}
                <span className="text-green-600">在线</span>
              </>
            ) : connectionStatus === 'connecting' ? (
              <>
                <RefreshCw className="w-3 h-3 text-amber-600 animate-spin" />{' '}
                <span className="text-amber-600">连接中</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3 text-red-600" />{' '}
                <span className="text-red-600">离线</span>
              </>
            )}
          </span>
          <span>
            行为： <span className="text-orange-600">{currentBehavior}</span>
          </span>
          <span>
            会话： <span className="text-purple-600">{chatHistory.length}条</span>
          </span>
          <span>
            协议： <span className="text-cyan-600">{transportLabel}</span>
          </span>
          {chatPerformance.responseCompleteMs !== null && (
            <>
              <span>
                首字:{' '}
                <span className="text-amber-600">{chatPerformance.firstTokenMs ?? '-'}ms</span>
              </span>
              <span>
                完整:{' '}
                <span className="text-emerald-600">{chatPerformance.responseCompleteMs}ms</span>
              </span>
            </>
          )}
        </div>
      </div>

      <div className="pointer-events-auto flex space-x-2 sm:space-x-3">
        {connectionStatus !== 'connected' && (
          <button
            onClick={onReconnect}
            className="p-3 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-500/30 hover:bg-amber-500/30 transition-all active:scale-95"
            title="重新连接"
            aria-label="重新连接"
          >
            <RefreshCw
              className={`w-5 h-5 text-amber-600 ${connectionStatus === 'connecting' ? 'animate-spin' : ''}`}
            />
          </button>
        )}
        <button
          onClick={onNewSession}
          className="p-3 rounded-full bg-white/60 backdrop-blur-md border border-white/40 hover:bg-white/80 transition-all active:scale-95 shadow-lg"
          title="新会话"
          aria-label="新会话"
        >
          <RotateCcw className="w-5 h-5 text-gray-700" />
        </button>
        <button
          onClick={onToggleSettings}
          aria-label="打开设置"
          className="p-3 rounded-full bg-white/60 backdrop-blur-md border border-white/40 hover:bg-white/80 transition-all active:scale-95 shadow-lg"
        >
          <Settings className="w-5 h-5 text-gray-700" />
        </button>
      </div>
    </div>
  );
}
