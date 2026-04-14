import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { useDigitalHumanStore } from '../store/digitalHumanStore';
import { useSystemStore, type ConnectionStatus } from '../store/systemStore';

interface ControlPanelProps {
  isPlaying: boolean;
  isRecording: boolean;
  isMuted: boolean;
  autoRotate: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  onToggleRecording: () => void;
  onToggleMute: () => void;
  onToggleAutoRotate: () => void;
  onVoiceCommand: (command: string) => void;
}

// 连接状态显示配置
const connectionStatusConfig: Record<
  ConnectionStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  connected: { label: '在线', color: 'text-green-600', icon: <Wifi className="w-3 h-3" /> },
  connecting: {
    label: '连接中',
    color: 'text-amber-600',
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  disconnected: { label: '离线', color: 'text-gray-500', icon: <WifiOff className="w-3 h-3" /> },
  error: { label: '错误', color: 'text-red-600', icon: <WifiOff className="w-3 h-3" /> },
};

export default function ControlPanel({
  isPlaying,
  isRecording,
  isMuted,
  autoRotate,
  onPlayPause,
  onReset,
  onToggleRecording,
  onToggleMute,
  onToggleAutoRotate,
  onVoiceCommand,
}: ControlPanelProps) {
  // 从 store 获取状态
  const connectionStatus = useSystemStore((s) => s.connectionStatus);
  const { isSpeaking, currentBehavior } = useDigitalHumanStore();
  const statusConfig = connectionStatusConfig[connectionStatus];

  const voiceCommands = [
    { command: '打招呼', label: '👋 打招呼' },
    { command: '跳舞', label: '💃 跳舞' },
    { command: '说话', label: '🗣️ 说话' },
    { command: '表情', label: '😊 表情' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-orange-100">
        <h2 className="text-lg font-medium text-gray-800">控制面板</h2>
        <div className="flex items-center space-x-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isRecording
                ? 'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                : 'bg-gray-300'
            }`}
          ></div>
          <span className="text-xs text-gray-600">{isRecording ? '录音进行中' : '空闲'}</span>
        </div>
      </div>

      {/* Playback Control */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-gray-500 tracking-wider">播放控制</h3>
        <div className="flex gap-2">
          <button
            onClick={onPlayPause}
            aria-label={isPlaying ? '暂停' : '播放'}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-xl transition-all ${
              isPlaying
                ? 'bg-red-100 hover:bg-red-200 text-red-600 border border-red-300'
                : 'bg-green-100 hover:bg-green-200 text-green-600 border border-green-300'
            }`}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span className="text-sm">{isPlaying ? '暂停' : '播放'}</span>
          </button>

          <button
            onClick={onReset}
            aria-label="重置"
            className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all border border-gray-200"
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <button
          onClick={onToggleAutoRotate}
          aria-label="自动旋转摄像机"
          aria-pressed={autoRotate}
          className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-xl transition-all text-sm border ${
            autoRotate
              ? 'bg-blue-100 text-blue-700 border-blue-300'
              : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
          }`}
        >
          <Settings size={14} />
          <span>自动旋转摄像机</span>
        </button>
      </div>

      {/* Audio Control */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-gray-500 tracking-wider">语音交互</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            onClick={onToggleRecording}
            aria-label={isRecording ? '停止录音' : '开始录音'}
            className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-xl transition-all ${
              isRecording
                ? 'bg-red-500 text-white shadow-lg shadow-red-200'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
            }`}
          >
            {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
            <span className="text-sm">{isRecording ? '停止录音' : '开始录音'}</span>
          </button>

          <button
            onClick={onToggleMute}
            aria-label={isMuted ? '取消静音' : '静音'}
            className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-xl transition-all border ${
              isMuted
                ? 'bg-gray-100 text-gray-600 border-gray-200'
                : 'bg-purple-100 text-purple-700 border-purple-300'
            }`}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span className="text-sm">{isMuted ? '取消静音' : '静音'}</span>
          </button>
        </div>
      </div>

      {/* Quick Commands */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-gray-500 tracking-wider">快速命令</h3>
        <div className="grid grid-cols-2 gap-2">
          {voiceCommands.map((cmd) => (
            <button
              key={cmd.command}
              onClick={() => onVoiceCommand(cmd.command)}
              aria-label={`快速命令：${cmd.label}`}
              className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs transition-colors text-left truncate"
            >
              {cmd.command}
            </button>
          ))}
        </div>
      </div>

      {/* System Status */}
      <div className="bg-orange-50 rounded-xl p-4 space-y-3 border border-orange-100">
        <h3 className="text-xs font-semibold text-gray-500">状态信息</h3>
        <div className="text-xs space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">连接状态</span>
            <span className={`flex items-center gap-1.5 ${statusConfig.color}`}>
              {statusConfig.icon}
              {statusConfig.label}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">语音引擎</span>
            <span className={isSpeaking ? 'text-green-600' : 'text-blue-600'}>
              {isSpeaking ? '播放中' : '就绪'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">当前行为</span>
            <span className="text-purple-700 font-mono uppercase">{currentBehavior}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">录音状态</span>
            <span className={isRecording ? 'text-red-600' : 'text-gray-500'}>
              {isRecording ? '录音中' : '待机'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
