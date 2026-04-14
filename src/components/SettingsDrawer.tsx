import React from 'react';
import { Settings, X, Sun, Moon } from 'lucide-react';
import { useDigitalHumanStore } from '../store/digitalHumanStore';
import { digitalHumanEngine } from '../core/avatar';
import { toast } from 'sonner';
import { useFocusTrap, useTheme } from '../hooks';
import ControlPanel from './ControlPanel';
import ExpressionControlPanel from './ExpressionControlPanel';
import BehaviorControlPanel from './BehaviorControlPanel';
import VisionMirrorPanel from './VisionMirrorPanel';
import VoiceInteractionPanel from './VoiceInteractionPanel';

interface SettingsDrawerProps {
  show: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onClose: () => void;
  // Callbacks forwarded from parent
  onPlayPause: () => void;
  onReset: () => void;
  onToggleRecording: () => void;
  onToggleMute: () => void;
  onToggleAutoRotate: () => void;
  onVoiceCommand: (cmd: string) => void;
  onChatSend: (text?: string) => void;
  onExpressionChange: (expression: string, intensity: number) => void;
  onBehaviorChange: (behavior: string, params: Record<string, unknown>) => void;
}

const TABS = [
  { key: 'basic', label: '基础控制' },
  { key: 'expression', label: '表情控制' },
  { key: 'behavior', label: '行为控制' },
  { key: 'vision', label: '视觉镜像' },
  { key: 'voice', label: '语音交互' },
] as const;

export default function SettingsDrawer({
  show,
  activeTab,
  onTabChange,
  onClose,
  onPlayPause,
  onReset,
  onToggleRecording,
  onToggleMute,
  onToggleAutoRotate,
  onVoiceCommand,
  onChatSend,
  onExpressionChange,
  onBehaviorChange,
}: SettingsDrawerProps) {
  const isPlaying = useDigitalHumanStore((s) => s.isPlaying);
  const isRecording = useDigitalHumanStore((s) => s.isRecording);
  const isMuted = useDigitalHumanStore((s) => s.isMuted);
  const autoRotate = useDigitalHumanStore((s) => s.autoRotate);
  const currentExpression = useDigitalHumanStore((s) => s.currentExpression);
  const currentBehavior = useDigitalHumanStore((s) => s.currentBehavior);

  const drawerRef = useFocusTrap<HTMLDivElement>(show);
  const { toggleTheme, isDark } = useTheme();

  return (
    <>
      {/* Mobile backdrop */}
      {show && <div className="fixed inset-0 bg-orange-50/50 z-40 sm:hidden" onClick={onClose} />}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="设置面板"
        className={`absolute top-0 right-0 h-full w-full sm:w-80 md:w-96 bg-white/90 backdrop-blur-xl border-l border-orange-100 z-30 transform transition-transform duration-500 ease-out shadow-2xl ${show ? 'translate-x-0' : 'translate-x-full'}`}
      >
      <div className="p-6 h-full flex flex-col">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2">
            <Settings className="w-4 h-4 text-orange-600" /> 控制系统
          </h2>
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-orange-100 rounded-lg transition-colors"
            aria-label={isDark ? '切换到浅色模式' : '切换到深色模式'}
          >
            {isDark ? <Sun className="w-5 h-5 text-orange-600" /> : <Moon className="w-5 h-5 text-gray-600" />}
          </button>
          <button onClick={onClose} aria-label="关闭设置" className="p-2 hover:bg-orange-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div role="tablist" className="flex space-x-1 bg-orange-50 p-1 rounded-lg mb-6 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${activeTab === tab.key ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-gray-600 hover:text-gray-900 hover:bg-orange-100'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div role="tabpanel" aria-label={activeTab} className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar">
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <ControlPanel
                  isPlaying={isPlaying}
                  isRecording={isRecording}
                  isMuted={isMuted}
                  autoRotate={autoRotate}
                  onPlayPause={onPlayPause}
                  onReset={onReset}
                  onToggleRecording={onToggleRecording}
                  onToggleMute={onToggleMute}
                  onToggleAutoRotate={onToggleAutoRotate}
                  onVoiceCommand={onVoiceCommand}
                />
              </div>
            </div>
          )}
          {activeTab === 'expression' && (
            <ExpressionControlPanel
              currentExpression={currentExpression}
              onExpressionChange={onExpressionChange}
            />
          )}
          {activeTab === 'behavior' && (
            <BehaviorControlPanel
              currentBehavior={currentBehavior}
              onBehaviorChange={onBehaviorChange}
            />
          )}
          {activeTab === 'vision' && (
            <div className="text-sm text-gray-700 p-4 border border-orange-100 rounded-xl bg-orange-50">
              视觉镜像模块需要摄像头权限。
              <VisionMirrorPanel
                onEmotionChange={(emotion) => {
                  if (emotion === 'happy') {
                    digitalHumanEngine.setExpression('smile');
                  } else if (emotion === 'surprised') {
                    digitalHumanEngine.setExpression('surprise');
                  } else {
                    digitalHumanEngine.setExpression('neutral');
                  }
                  digitalHumanEngine.setEmotion(emotion);
                }}
                onHeadMotion={(motion) => {
                  digitalHumanEngine.playAnimation(motion);
                  toast(`检测到动作：${motion}`, { icon: '📸' });
                }}
              />
            </div>
          )}
          {activeTab === 'voice' && (
            <div className="space-y-4">
              <VoiceInteractionPanel
                onTranscript={(text) => onChatSend(text)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
