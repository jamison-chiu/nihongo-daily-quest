import React from 'react';
import { JLPTLevel, UserSettings } from '../types';

interface SettingsProps {
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
  onCancel: () => void;
}

const DIFFICULTY_CONFIG: Record<JLPTLevel, { label: string; description: string; color: string }> = {
  [JLPTLevel.N5]: {
    label: "入門",
    description: "適合剛開始學習日文，能理解基礎招呼語、平假名與片假名，以及非常基礎的單字。",
    color: "bg-emerald-400"
  },
  [JLPTLevel.N4]: {
    label: "初級",
    description: "能理解基本的日常會話，閱讀簡單的生活文章，適合已掌握基礎文法的學習者。",
    color: "bg-teal-400"
  },
  [JLPTLevel.N3]: {
    label: "中級",
    description: "能理解日常生活中常見的具體情境，閱讀稍微複雜的文章，是邁向進階日文的轉折點。",
    color: "bg-sky-400"
  },
  [JLPTLevel.N2]: {
    label: "上級",
    description: "能理解廣泛場合的日文，包括新聞、雜誌及一般商務情境，具備較高程度的聽讀能力。",
    color: "bg-indigo-400"
  },
  [JLPTLevel.N1]: {
    label: "精通",
    description: "能掌握高難度的文章與抽象概念，聽讀流利，接近母語人士的日文程度。",
    color: "bg-violet-400"
  }
};

export const Settings: React.FC<SettingsProps> = ({ settings, onSave, onCancel }) => {
  const [formData, setFormData] = React.useState<UserSettings>(settings);

  const handleChange = (field: keyof UserSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const currentLevelInfo = DIFFICULTY_CONFIG[formData.level];

  return (
    <div className="flex flex-col h-full p-6 max-w-md mx-auto w-full">
      <h2 className="text-2xl font-bold text-indigo-jp-500 mb-6">學習設定</h2>
      
      <div className="space-y-8 flex-1 overflow-y-auto no-scrollbar pb-4">
        
        {/* Difficulty Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">選擇學習難度</label>
          <div className="flex flex-col gap-4">
            {/* Buttons Row */}
            <div className="flex justify-between gap-2">
              {(Object.keys(DIFFICULTY_CONFIG) as JLPTLevel[]).reverse().map((level) => {
                 const config = DIFFICULTY_CONFIG[level];
                 const isSelected = formData.level === level;
                 return (
                  <button
                    key={level}
                    onClick={() => handleChange('level', level)}
                    className={`flex-1 py-2 px-1 rounded-lg text-xs font-bold transition-all duration-200 ${
                      isSelected
                        ? `${config.color} text-white shadow-md transform scale-105`
                        : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {config.label}
                  </button>
                 );
              })}
            </div>

            {/* Selected Info Card */}
            <div className={`p-5 rounded-2xl border-2 transition-all duration-300 ${
                currentLevelInfo.color.replace('bg-', 'border-').replace('400', '100')
              } bg-white relative overflow-hidden`}>
                
                <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-white text-xs font-bold ${currentLevelInfo.color}`}>
                  {formData.level}
                </div>

                <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${currentLevelInfo.color}`}></span>
                  {currentLevelInfo.label}程度
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {currentLevelInfo.description}
                </p>
            </div>
          </div>
        </div>

        {/* Sliders Container */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-6">
            {/* Vocab Count */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="text-sm font-medium text-gray-700">每日單字量</label>
                <span className="text-2xl font-bold text-sakura-500">{formData.vocabCount}</span>
              </div>
              <input
                type="range"
                min="3"
                max="20"
                step="1"
                value={formData.vocabCount}
                onChange={(e) => handleChange('vocabCount', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-sakura-500 hover:bg-gray-200 transition-colors"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>3個</span>
                <span>20個</span>
              </div>
            </div>

            {/* Grammar Count */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="text-sm font-medium text-gray-700">每日文法量</label>
                <span className="text-2xl font-bold text-bamboo-500">{formData.grammarCount}</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={formData.grammarCount}
                onChange={(e) => handleChange('grammarCount', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-bamboo-500 hover:bg-gray-200 transition-colors"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>1個</span>
                <span>10個</span>
              </div>
            </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 flex gap-3 items-start">
          <span className="text-lg">💡</span>
          <p className="text-xs text-yellow-800 pt-1 leading-relaxed">
            調整後的設定將會在下一次點擊「重新產生課程」或明天的新課程中生效。
          </p>
        </div>
      </div>

      <div className="flex gap-4 pt-4 mt-auto border-t border-gray-100">
        <button
          onClick={onCancel}
          className="flex-1 py-3 px-4 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors"
        >
          取消
        </button>
        <button
          onClick={() => onSave(formData)}
          className="flex-1 py-3 px-4 bg-indigo-jp-500 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-jp-600 transition-all active:scale-95"
        >
          儲存設定
        </button>
      </div>
    </div>
  );
};