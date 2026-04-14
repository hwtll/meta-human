import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Brain, Zap, Target, Clock, TrendingUp } from 'lucide-react';

interface BehaviorState {
  state: string;
  confidence: number;
  lastUpdate: Date;
  activity: string;
  goal: string;
}

type BehaviorParameters = Record<string, unknown>;

interface BehaviorControlPanelProps {
  currentBehavior: string;
  onBehaviorChange: (behavior: string, parameters: BehaviorParameters) => void;
}

export default function BehaviorControlPanel({ currentBehavior, onBehaviorChange }: BehaviorControlPanelProps) {
  const [behaviorState, setBehaviorState] = useState<BehaviorState>({
    state: 'idle',
    confidence: 0.8,
    lastUpdate: new Date(),
    activity: '待机',
    goal: '等待输入'
  });

  const [isAutoMode, setIsAutoMode] = useState(false);
  const decisionInterval = 3000;

  const behaviors = useMemo(
    () => [
      {
        name: 'idle',
        label: '待机',
        icon: <Clock size={20} />,
        color: 'text-gray-400',
        description: '基础待机循环',
        parameters: { idleTime: 5000, breathing: true },
      },
      {
        name: 'greeting',
        label: '问候',
        icon: <Target size={20} />,
        color: 'text-green-400',
        description: '友好挥手和微笑',
        parameters: { wave: true, smile: true, duration: 3000 },
      },
      {
        name: 'listening',
        label: '倾听',
        icon: <Brain size={20} />,
        color: 'text-blue-400',
        description: '主动注意力集中',
        parameters: { headNod: true, eyeContact: true, attention: 0.9 },
      },
      {
        name: 'thinking',
        label: '思考',
        icon: <Activity size={20} />,
        color: 'text-yellow-400',
        description: '处理动画',
        parameters: { headTilt: true, pause: true, processing: true },
      },
      {
        name: 'speaking',
        label: '说话',
        icon: <TrendingUp size={20} />,
        color: 'text-purple-400',
        description: '主动对话',
        parameters: { mouthMove: true, gestures: true, emphasis: 0.8 },
      },
      {
        name: 'excited',
        label: '兴奋',
        icon: <Zap size={20} />,
        color: 'text-orange-400',
        description: '高能量状态',
        parameters: { energy: 0.9, movement: true, animation: 'bounce' },
      },
    ],
    []
  );

  const makeAutoDecision = useCallback(() => {
    const now = new Date();
    let newBehavior = 'idle';
    let newParameters: BehaviorParameters = {};
    let newConfidence = 0.7;

    if (Math.random() > 0.7) {
      newBehavior = 'greeting';
      newConfidence = 0.8;
    } else if (Math.random() > 0.9) {
      newBehavior = 'excited';
      newConfidence = 0.6;
    }

    const selectedBehavior = behaviors.find(b => b.name === newBehavior);
    if (selectedBehavior) newParameters = selectedBehavior.parameters;

    setBehaviorState({
      state: newBehavior,
      confidence: newConfidence,
      lastUpdate: now,
      activity: behaviors.find(b => b.name === newBehavior)?.label || '未知',
      goal: `自动切换至${behaviors.find(b => b.name === newBehavior)?.label}`
    });

    onBehaviorChange(newBehavior, newParameters);
  }, [behaviors, onBehaviorChange]);

  // Auto Decision Mock
  useEffect(() => {
    if (!isAutoMode) return;
    const interval = setInterval(() => {
      makeAutoDecision();
    }, decisionInterval);
    return () => clearInterval(interval);
  }, [decisionInterval, isAutoMode, makeAutoDecision]);

  const handleBehaviorClick = (behaviorName: string, parameters: BehaviorParameters) => {
    const behavior = behaviors.find(b => b.name === behaviorName);
    if (!behavior) return;

    setBehaviorState({
      state: behaviorName,
      confidence: 0.9,
      lastUpdate: new Date(),
      activity: behavior.label,
      goal: `Manual override: ${behavior.label}`
    });

    onBehaviorChange(behaviorName, parameters);
  };

  const toggleAutoMode = () => {
    setIsAutoMode(!isAutoMode);
    setBehaviorState(prev => ({
      ...prev,
      goal: !isAutoMode ? '自动驾驶已启动' : '手动控制'
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-orange-100 pb-4">
        <h3 className="text-lg font-medium text-gray-800">行为引擎</h3>
        <div className="flex items-center space-x-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isAutoMode ? 'bg-green-500 animate-pulse' : 'bg-gray-200'}`}></div>
          <span className="text-xs text-gray-600">{isAutoMode ? '自动' : '手动'}</span>
        </div>
      </div>

      {/* State Monitor */}
      <div className="bg-orange-50 rounded-xl p-4 space-y-2 border border-orange-100 font-mono text-xs">
        <div className="flex justify-between">
          <span className="text-gray-500">状态</span>
          <span className="text-green-600 uppercase">{behaviorState.state}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">置信度</span>
          <span className="text-blue-600">{Math.round(behaviorState.confidence * 100)}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">目标</span>
          <span className="text-gray-600 truncate max-w-[150px] text-right">{behaviorState.goal}</span>
        </div>
      </div>

      {/* Behavior Grid */}
      <div className="grid grid-cols-2 gap-3">
        {behaviors.map((behavior) => (
          <button
            key={behavior.name}
            onClick={() => handleBehaviorClick(behavior.name, behavior.parameters)}
            aria-pressed={currentBehavior === behavior.name}
            className={`flex items-center space-x-3 p-3 rounded-xl border transition-all text-left ${
              currentBehavior === behavior.name
                ? 'border-orange-400 bg-orange-50 shadow-[0_0_10px_rgba(251,146,60,0.3)]'
                : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
            }`}
          >
            <div className={`p-2 rounded-lg bg-white shadow-sm ${behavior.color}`}>
              {behavior.icon}
            </div>
            <div>
              <div className="font-medium text-gray-700 text-sm">{behavior.label}</div>
              <div className="text-[10px] text-gray-500">{behavior.description}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Auto Switch */}
      <div className="pt-4 border-t border-orange-100">
         <button
            onClick={toggleAutoMode}
            aria-label="自动模式"
            aria-pressed={isAutoMode}
            className={`w-full px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
              isAutoMode
                ? 'bg-green-100 text-green-700 border-green-300'
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            {isAutoMode ? '退出自动驾驶' : '启动自动驾驶'}
          </button>
      </div>
    </div>
  );
}
