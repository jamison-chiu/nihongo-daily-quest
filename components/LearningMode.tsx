import React, { useState } from 'react';
import { DailyLesson, Vocabulary, Grammar } from '../types';

interface LearningModeProps {
  lesson: DailyLesson;
  onFinish: () => void;
}

const SpeakerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
  </svg>
);

const speak = (text: string) => {
  if (!window.speechSynthesis) return;
  
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = 0.9; // Slightly slower for learning
  
  window.speechSynthesis.speak(utterance);
};

export const LearningMode: React.FC<LearningModeProps> = ({ lesson, onFinish }) => {
  const [tab, setTab] = useState<'vocab' | 'grammar'>('vocab');
  
  const vocabList = lesson.vocabularies;
  const grammarList = lesson.grammars;

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto w-full pb-24">
      <div className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800">今日學習</h2>
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setTab('vocab')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              tab === 'vocab' ? 'bg-white text-indigo-jp-500 shadow-sm' : 'text-gray-500'
            }`}
          >
            單字 ({vocabList.length})
          </button>
          <button
            onClick={() => setTab('grammar')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              tab === 'grammar' ? 'bg-white text-indigo-jp-500 shadow-sm' : 'text-gray-500'
            }`}
          >
            文法 ({grammarList.length})
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {tab === 'vocab' && vocabList.map((item, idx) => (
          <VocabCard key={idx} item={item} index={idx} />
        ))}
        
        {tab === 'grammar' && grammarList.map((item, idx) => (
          <GrammarCard key={idx} item={item} index={idx} />
        ))}

        <div className="pt-8 pb-4">
           <button 
             onClick={onFinish}
             className="w-full py-4 bg-gradient-to-r from-sakura-400 to-sakura-500 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
           >
             開始測驗練習 →
           </button>
        </div>
      </div>
    </div>
  );
};

const VocabCard: React.FC<{ item: Vocabulary; index: number }> = ({ item, index }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group">
    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-jp-500"></div>
    <div className="flex justify-between items-start mb-2">
      <div className="flex-1">
        <span className="text-xs font-bold text-gray-400 mb-1 block">#{index + 1}</span>
        <div className="flex items-baseline gap-2 flex-wrap">
          <h3 className="text-3xl font-bold text-gray-800">{item.word}</h3>
          <button 
            onClick={() => speak(item.word)} 
            className="text-indigo-jp-500 hover:text-indigo-jp-600 bg-indigo-50 p-2 rounded-full active:scale-95 transition-all"
            aria-label="Play audio"
            title="播放發音"
          >
            <SpeakerIcon />
          </button>
        </div>
        <p className="text-indigo-jp-500 font-medium text-lg mt-1">{item.reading}</p>
        {item.romaji && <p className="text-gray-400 text-sm font-mono mt-0.5">{item.romaji}</p>}
      </div>
      <div className="bg-sakura-50 text-sakura-600 px-3 py-1 rounded-full text-xs font-bold shrink-0">
        單字
      </div>
    </div>
    <div className="mt-4 pt-4 border-t border-gray-100">
      <p className="text-gray-700 font-bold mb-2 text-lg">{item.meaning}</p>
      <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600">
        <div className="flex justify-between items-start gap-2 mb-1">
            <p className="italic font-medium text-gray-800">{item.exampleSentence}</p>
            <button 
                onClick={() => speak(item.exampleSentence)}
                className="text-gray-400 hover:text-indigo-jp-500 shrink-0 p-1"
                title="播放例句"
            >
                <SpeakerIcon />
            </button>
        </div>
        {item.exampleRomaji && (
            <p className="text-gray-400 font-mono text-xs mb-1.5">{item.exampleRomaji}</p>
        )}
        <p className="text-gray-500">{item.exampleTranslation}</p>
      </div>
    </div>
  </div>
);

const GrammarCard: React.FC<{ item: Grammar; index: number }> = ({ item, index }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
    <div className="absolute top-0 left-0 w-1 h-full bg-bamboo-500"></div>
    <div className="flex justify-between items-start mb-2">
      <div className="flex-1">
        <span className="text-xs font-bold text-gray-400 mb-1 block">#{index + 1}</span>
        <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xl font-bold text-gray-800">{item.pattern}</h3>
            <button 
                onClick={() => speak(item.pattern)} 
                className="text-bamboo-500 hover:text-bamboo-600 bg-green-50 p-1.5 rounded-full active:scale-95 transition-all"
                aria-label="Play audio"
                title="播放發音"
            >
                <SpeakerIcon />
            </button>
        </div>
        {item.romaji && <p className="text-gray-400 text-xs font-mono mt-1">{item.romaji}</p>}
      </div>
      <div className="bg-bamboo-50 text-bamboo-500 px-3 py-1 rounded-full text-xs font-bold shrink-0">
        文法
      </div>
    </div>
    <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-gray-800 font-bold mb-1 text-lg">{item.meaning}</p>
        <p className="text-gray-600 text-sm mb-3">{item.explanation}</p>
      <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600">
        <div className="flex justify-between items-start gap-2 mb-1">
            <p className="italic font-medium text-gray-800">{item.exampleSentence}</p>
            <button 
                onClick={() => speak(item.exampleSentence)}
                className="text-gray-400 hover:text-bamboo-500 shrink-0 p-1"
                title="播放例句"
            >
                <SpeakerIcon />
            </button>
        </div>
        {item.exampleRomaji && (
            <p className="text-gray-400 font-mono text-xs mb-1.5">{item.exampleRomaji}</p>
        )}
        <p className="text-gray-500">{item.exampleTranslation}</p>
      </div>
    </div>
  </div>
);