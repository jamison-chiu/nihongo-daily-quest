import React, { useState, useEffect, useCallback } from 'react';
import { Settings } from './components/Settings';
import { LearningMode } from './components/LearningMode';
import { QuizGame } from './components/QuizGame';
import { generateLesson } from './services/geminiService';
import { UserSettings, DailyLesson, AppView, JLPTLevel } from './types';

// Icons
const BookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
);
const SettingsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);
const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
);

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Settings State
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('nihongo_settings');
    return saved ? JSON.parse(saved) : { level: JLPTLevel.N5, vocabCount: 5, grammarCount: 3 };
  });

  // Daily Lesson State
  const [dailyLesson, setDailyLesson] = useState<DailyLesson | null>(() => {
    const saved = localStorage.getItem('nihongo_daily_lesson');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Check if it's from today (optional logic: reset if date differs)
      const today = new Date().toISOString().split('T')[0];
      if (parsed.date === today) {
        return parsed;
      }
    }
    return null;
  });

  const fetchLesson = useCallback(async (forced: boolean = false) => {
    if (dailyLesson && !forced) return; // Already have data

    setLoading(true);
    setError(null);
    try {
      const lesson = await generateLesson(settings.level, settings.vocabCount, settings.grammarCount);
      setDailyLesson(lesson);
      localStorage.setItem('nihongo_daily_lesson', JSON.stringify(lesson));
      setView(AppView.LEARN);
    } catch (err: any) {
      setError(err.message || '無法產生課程，請檢查 API Key 或網路連線');
    } finally {
      setLoading(false);
    }
  }, [settings, dailyLesson]);

  const handleSettingsSave = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('nihongo_settings', JSON.stringify(newSettings));
    setView(AppView.DASHBOARD);
    // Note: We don't auto-fetch here to let user decide when to generate new content
  };

  const handleStartLearning = () => {
    if (!dailyLesson) {
      fetchLesson();
    } else {
      setView(AppView.LEARN);
    }
  };

  // ---------------- Render Views ----------------

  const renderDashboard = () => (
    <div className="flex flex-col h-full p-6 items-center justify-center text-center max-w-md mx-auto">
      <div className="mb-8 p-4 bg-white rounded-full shadow-lg border-4 border-sakura-100">
        <span className="text-6xl">🗻</span>
      </div>
      <h1 className="text-3xl font-bold text-indigo-jp-500 mb-2">Nihongo Daily</h1>
      <p className="text-gray-500 mb-8">每天一點點，日文進步多一點</p>

      <div className="w-full bg-white rounded-2xl p-6 shadow-sm mb-8 border border-gray-100">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">今日目標</h3>
        <div className="flex justify-around items-center">
            <div className="flex flex-col">
                <span className="text-3xl font-black text-indigo-jp-500">{settings.level}</span>
                <span className="text-xs text-gray-400">程度</span>
            </div>
            <div className="w-px h-12 bg-gray-100"></div>
            <div className="flex flex-col">
                <span className="text-3xl font-black text-sakura-500">{settings.vocabCount}</span>
                <span className="text-xs text-gray-400">單字</span>
            </div>
            <div className="w-px h-12 bg-gray-100"></div>
            <div className="flex flex-col">
                <span className="text-3xl font-black text-bamboo-500">{settings.grammarCount}</span>
                <span className="text-xs text-gray-400">文法</span>
            </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm w-full">
          {error}
        </div>
      )}

      <button
        onClick={handleStartLearning}
        disabled={loading}
        className="w-full py-4 bg-indigo-jp-500 text-white rounded-2xl text-lg font-bold shadow-lg hover:bg-indigo-jp-600 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
      >
        {loading ? (
            <span className="animate-pulse">AI 生成課程中...</span>
        ) : dailyLesson ? (
            '繼續今日課程'
        ) : (
            '開始今日學習'
        )}
      </button>
      
      {dailyLesson && !loading && (
          <button 
            onClick={() => fetchLesson(true)}
            className="mt-4 text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1"
          >
            <RefreshIcon /> 重新產生課程
          </button>
      )}
    </div>
  );

  return (
    <div className="h-screen bg-gray-50 font-sans text-gray-800 flex flex-col overflow-hidden">
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {view === AppView.DASHBOARD && renderDashboard()}
        {view === AppView.SETTINGS && (
          <Settings 
            settings={settings} 
            onSave={handleSettingsSave} 
            onCancel={() => setView(AppView.DASHBOARD)} 
          />
        )}
        {view === AppView.LEARN && dailyLesson && (
            <LearningMode 
                lesson={dailyLesson} 
                onFinish={() => setView(AppView.QUIZ)} 
            />
        )}
        {view === AppView.QUIZ && dailyLesson && (
            <QuizGame 
                lesson={dailyLesson} 
                onExit={() => setView(AppView.DASHBOARD)} 
            />
        )}
      </main>

      {/* Navigation (Only show on Dashboard/Settings/Learn mostly, hidden during Quiz maybe?) */}
      {view !== AppView.QUIZ && (
          <nav className="bg-white border-t border-gray-200 px-6 py-3 flex justify-around items-center shrink-0 safe-area-bottom">
            <button 
                onClick={() => setView(AppView.DASHBOARD)}
                className={`flex flex-col items-center gap-1 ${view === AppView.DASHBOARD ? 'text-indigo-jp-500' : 'text-gray-400'}`}
            >
                <BookIcon />
                <span className="text-[10px] font-bold">主頁</span>
            </button>
            <button 
                onClick={() => setView(AppView.SETTINGS)}
                className={`flex flex-col items-center gap-1 ${view === AppView.SETTINGS ? 'text-indigo-jp-500' : 'text-gray-400'}`}
            >
                <SettingsIcon />
                <span className="text-[10px] font-bold">設定</span>
            </button>
          </nav>
      )}
    </div>
  );
};

export default App;
