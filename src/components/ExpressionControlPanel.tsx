import React, { useState } from 'react';
import { Palette, Eye, Smile, Frown, Meh, Laugh, Angry } from 'lucide-react';

interface ExpressionControl {
  name: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  intensity: number;
}

interface ExpressionControlPanelProps {
  currentExpression: string;
  onExpressionChange: (expression: string, intensity: number) => void;
}

export default function ExpressionControlPanel({ currentExpression, onExpressionChange }: ExpressionControlPanelProps) {
  const [intensity, setIntensity] = useState(0.8);

  const expressions: ExpressionControl[] = [
    { name: 'neutral', label: '中性', icon: <Meh size={20} />, color: 'text-gray-400', intensity: 0.5 },
    { name: 'smile', label: '微笑', icon: <Smile size={20} />, color: 'text-green-400', intensity: 0.7 },
    { name: 'laugh', label: '大笑', icon: <Laugh size={20} />, color: 'text-yellow-400', intensity: 1.0 },
    { name: 'surprise', label: '惊讶', icon: <Smile size={20} />, color: 'text-orange-400', intensity: 0.8 },
    { name: 'sad', label: '悲伤', icon: <Frown size={20} />, color: 'text-blue-400', intensity: 0.6 },
    { name: 'angry', label: '愤怒', icon: <Angry size={20} />, color: 'text-red-400', intensity: 0.9 },
    { name: 'blink', label: '眨眼', icon: <Eye size={20} />, color: 'text-purple-400', intensity: 0.4 },
  ];

  const handleExpressionClick = (expressionName: string, defaultIntensity: number) => {
    setIntensity(defaultIntensity);
    onExpressionChange(expressionName, defaultIntensity);
  };

  const handleIntensityChange = (newIntensity: number) => {
    setIntensity(newIntensity);
    if (currentExpression) {
      onExpressionChange(currentExpression, newIntensity);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-orange-100 pb-4">
        <h3 className="text-lg font-medium text-gray-800">表情控制</h3>
        <div className="flex items-center space-x-2 px-3 py-1 bg-orange-50 rounded-full border border-orange-100">
          <Palette size={14} className="text-gray-500" />
          <span className="text-xs text-gray-700 font-mono">{currentExpression || '中性'}</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3">
        {expressions.map((expression) => (
          <button
            key={expression.name}
            onClick={() => handleExpressionClick(expression.name, expression.intensity)}
            aria-pressed={currentExpression === expression.name}
            className={`flex items-center space-x-3 p-3 rounded-xl border transition-all duration-200 group text-left ${
              currentExpression === expression.name
                ? 'border-orange-400 bg-orange-50 shadow-[0_0_10px_rgba(251,146,60,0.3)]'
                : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300'
            }`}
          >
            <div className={`p-2 rounded-lg bg-white shadow-sm ${expression.color}`}>
              {expression.icon}
            </div>
            <div>
              <div className="font-medium text-gray-700 text-sm">{expression.label}</div>
              <div className="text-[10px] text-gray-500">
                强度：{Math.round(expression.intensity * 100)}%
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Intensity Slider */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-500 tracking-wider">表情强度</label>
          <span className="text-xs font-mono text-orange-600">{Math.round(intensity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={intensity}
          onChange={(e) => handleIntensityChange(parseFloat(e.target.value))}
          aria-label="表情强度"
          className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
        />
      </div>

      {/* Advanced Triggers */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-gray-500 tracking-wider">微表情</h4>
        <div className="grid grid-cols-2 gap-2">
          {[{ label: '挑眉', key: 'eyebrow_raise' }, { label: '快眨', key: 'eye_blink' }, { label: '张嘴', key: 'mouth_open' }, { label: '点头', key: 'head_nod' }].map((action, i) => {
             return (
              <button
                key={action.key}
                onClick={() => onExpressionChange(action.key, intensity)}
                aria-label={action.label}
                className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-xs transition-colors"
              >
                {action.label}
              </button>
             )
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-orange-100">
        <button
          onClick={() => {
            onExpressionChange('neutral', 0.5);
            setIntensity(0.5);
          }}
          className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm"
        >
          Reset Expression
        </button>
      </div>
    </div>
  );
}
