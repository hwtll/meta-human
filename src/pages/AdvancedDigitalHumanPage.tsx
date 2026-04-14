import React from 'react';
import DigitalHumanViewer from '../components/DigitalHumanViewer';
import TopHUD from '../components/TopHUD';
import SettingsDrawer from '../components/SettingsDrawer';
import ChatDock from '../components/ChatDock';
import { useAdvancedDigitalHumanController } from '../hooks/useAdvancedDigitalHumanController';
import { Toaster } from 'sonner';

export default function AdvancedDigitalHumanPage() {
  const {
    activeTab,
    autoRotate,
    chatInput,
    closeSettings,
    handleBehaviorChange,
    handleChatSend,
    handleExpressionChange,
    handleModelLoad,
    handleNewSession,
    handlePlayPause,
    handleReset,
    handleToggleRecording,
    handleVoiceCommand,
    isChatLoading,
    reconnect,
    setActiveTab,
    setChatInput,
    showSettings,
    toggleMute,
    toggleSettings,
    toggleAutoRotate,
  } = useAdvancedDigitalHumanController();

  return (
    <div className="relative w-screen h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-yellow-50 overflow-hidden font-sans text-gray-800 selection:bg-orange-500/30">
      <Toaster position="top-center" theme="light" />

      {/* Background 3D Viewer */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-amber-100/50 z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-200/30 via-amber-100/20 to-yellow-100/30 z-0 pointer-events-none" />
        <DigitalHumanViewer
          modelUrl="/vrm/7217888439440695987.vrm"
          autoRotate={autoRotate}
          showControls={false}
          onModelLoad={handleModelLoad}
        />
      </div>

      <TopHUD
        onToggleSettings={toggleSettings}
        onReconnect={reconnect}
        onNewSession={handleNewSession}
      />

      <SettingsDrawer
        show={showSettings}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onClose={closeSettings}
        onPlayPause={handlePlayPause}
        onReset={handleReset}
        onToggleRecording={handleToggleRecording}
        onToggleMute={toggleMute}
        onToggleAutoRotate={toggleAutoRotate}
        onVoiceCommand={handleVoiceCommand}
        onChatSend={handleChatSend}
        onExpressionChange={handleExpressionChange}
        onBehaviorChange={handleBehaviorChange}
      />

      <ChatDock
        chatInput={chatInput}
        onChatInputChange={setChatInput}
        onSend={handleChatSend}
        onToggleRecording={handleToggleRecording}
        isChatLoading={isChatLoading}
      />
    </div>
  );
}
