import React, { useState, useEffect, useMemo } from 'react';
import { DailyLesson, QuizQuestion, Vocabulary } from '../types';

interface QuizGameProps {
  lesson: DailyLesson;
  onExit: () => void;
}

export const QuizGame: React.FC<QuizGameProps> = ({ lesson, onExit }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Vocabulary specific state (spelling)
  const [selectedTiles, setSelectedTiles] = useState<string[]>([]);
  const [shuffledTiles, setShuffledTiles] = useState<{id: number, char: string}[]>([]);

  // Grammar specific state (choice)
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Prepare questions
  const questions: QuizQuestion[] = useMemo(() => {
    const q: QuizQuestion[] = [];
    
    // Create Vocab Questions (Spelling)
    lesson.vocabularies.forEach((v, i) => {
      q.push({
        id: `v-${i}`,
        type: 'VOCAB_SPELLING',
        question: v.meaning,
        answer: v.reading, // The kana reading is the target
        dataRef: v,
      });
    });

    // Create Grammar Questions (Multiple Choice)
    lesson.grammars.forEach((g, i) => {
      // Create options: correct answer + 3 random others from current list or generic distractors
      const otherGrammars = lesson.grammars.filter(og => og.pattern !== g.pattern);
      const distractors = otherGrammars.slice(0, 3).map(og => og.pattern);
      
      // Pad with dummy if not enough
      while(distractors.length < 3) {
        distractors.push('～ことだ'); 
      }
      
      const options = [g.pattern, ...distractors.slice(0,3)].sort(() => Math.random() - 0.5);

      q.push({
        id: `g-${i}`,
        type: 'GRAMMAR_CHOICE',
        question: `哪個文法表示「${g.meaning}」？`,
        answer: g.pattern,
        options,
        dataRef: g
      });
    });

    return q.sort(() => Math.random() - 0.5); // Shuffle all questions
  }, [lesson]);

  const currentQ = questions[currentQIndex];

  // Initialize Tile Logic for Spelling
  useEffect(() => {
    if (currentQ?.type === 'VOCAB_SPELLING') {
      setSelectedTiles([]);
      setFeedback(null);
      
      // Create tiles: Correct answer characters + some random kana
      const correctChars = currentQ.answer.split('');
      const randomKana = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
      const distractors = Array.from({length: 4}, () => randomKana[Math.floor(Math.random() * randomKana.length)]);
      
      const combined = [...correctChars, ...distractors]
        .map((char, idx) => ({ id: idx, char }))
        .sort(() => Math.random() - 0.5);
      
      setShuffledTiles(combined);
    } else {
        setSelectedOption(null);
        setFeedback(null);
    }
  }, [currentQIndex, questions]);

  const handleTileClick = (char: string, id: number) => {
      if (feedback) return;
      // If already selected, remove it
      // Simple logic: Add to selected
      setSelectedTiles(prev => [...prev, char]);
      setShuffledTiles(prev => prev.filter(t => t.id !== id));
  };

  const handleResetTiles = () => {
    if (currentQ?.type !== 'VOCAB_SPELLING') return;
    setSelectedTiles([]);
    
    // Re-construct shuffled tiles from scratch based on current Q logic to reset fully
    const correctChars = currentQ.answer.split('');
    const randomKana = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
    // Note: In a real app we'd save the initial shuffled state to restore it exactly, 
    // but regenerating similar distractors is acceptable for this demo simplicity.
    const distractors = Array.from({length: 4}, () => randomKana[Math.floor(Math.random() * randomKana.length)]);
     const combined = [...correctChars, ...distractors]
        .map((char, idx) => ({ id: idx, char }))
        .sort(() => Math.random() - 0.5);
    setShuffledTiles(combined);
  };

  const checkSpelling = () => {
      const attempt = selectedTiles.join('');
      if (attempt === currentQ.answer) {
          handleSuccess();
      } else {
          handleFailure();
      }
  };

  const checkChoice = (choice: string) => {
      if(feedback) return;
      setSelectedOption(choice);
      if (choice === currentQ.answer) {
          handleSuccess();
      } else {
          handleFailure();
      }
  };

  const handleSuccess = () => {
      setScore(s => s + 1);
      setFeedback('correct');
      setTimeout(nextQuestion, 1500);
  };

  const handleFailure = () => {
      setFeedback('wrong');
      setTimeout(nextQuestion, 2000); // Longer delay to see correct answer
  };

  const nextQuestion = () => {
      if (currentQIndex < questions.length - 1) {
          setCurrentQIndex(prev => prev + 1);
      } else {
          setShowResult(true);
      }
  };

  if (showResult) {
      return (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white/50 backdrop-blur-sm">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">測驗完成!</h2>
              <p className="text-gray-600 mb-6">今日練習結束</p>
              
              <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm mb-8">
                  <div className="text-5xl font-black text-indigo-jp-500 mb-2">{score} / {questions.length}</div>
                  <div className="text-sm text-gray-400">正確率</div>
              </div>

              <button 
                onClick={onExit}
                className="w-full max-w-sm py-3 bg-indigo-jp-500 text-white rounded-xl shadow-lg hover:bg-indigo-jp-600 font-bold"
              >
                  回到主頁
              </button>
          </div>
      );
  }

  return (
    <div className="flex flex-col h-full max-w-md mx-auto relative overflow-hidden">
        {/* Progress Bar */}
        <div className="h-2 bg-gray-200 w-full">
            <div 
                className="h-full bg-sakura-400 transition-all duration-300" 
                style={{ width: `${((currentQIndex + 1) / questions.length) * 100}%`}}
            />
        </div>

        <div className="flex-1 flex flex-col p-6">
            <div className="flex justify-between text-sm text-gray-400 mb-8">
                <span>Question {currentQIndex + 1}/{questions.length}</span>
                <span>Score: {score}</span>
            </div>

            {/* Question Card */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center mb-8 min-h-[160px] flex flex-col justify-center items-center relative">
                {feedback === 'correct' && (
                     <div className="absolute inset-0 bg-green-500/10 flex items-center justify-center rounded-2xl animate-pulse">
                         <span className="text-6xl font-bold text-green-500">O</span>
                     </div>
                )}
                {feedback === 'wrong' && (
                     <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center rounded-2xl animate-pulse">
                         <span className="text-4xl font-bold text-red-500 flex flex-col items-center">
                            <span>X</span>
                            <span className="text-lg mt-2">{currentQ.answer}</span>
                         </span>
                     </div>
                )}
                
                <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2 block">
                    {currentQ.type === 'VOCAB_SPELLING' ? '單字拼寫' : '文法選擇'}
                </span>
                <h3 className="text-2xl font-bold text-gray-800">
                    {currentQ.question}
                </h3>
            </div>

            {/* Interaction Area */}
            <div className="flex-1">
                {currentQ.type === 'VOCAB_SPELLING' ? (
                    <div className="flex flex-col items-center">
                        {/* Answer Display */}
                        <div className="flex gap-2 mb-8 min-h-[50px] justify-center flex-wrap">
                            {selectedTiles.map((char, i) => (
                                <div key={i} className="w-12 h-12 flex items-center justify-center bg-indigo-jp-50 border-2 border-indigo-jp-200 rounded-lg text-xl font-bold text-indigo-jp-600">
                                    {char}
                                </div>
                            ))}
                            {selectedTiles.length === 0 && (
                                <span className="text-gray-300 italic self-center">請點選下方字母拼出讀音</span>
                            )}
                        </div>

                        {/* Tiles */}
                        <div className="grid grid-cols-5 gap-2 w-full mb-8">
                            {shuffledTiles.map((tile) => (
                                <button
                                    key={tile.id}
                                    onClick={() => handleTileClick(tile.char, tile.id)}
                                    className="aspect-square bg-white shadow-sm border border-gray-200 rounded-lg text-lg font-medium hover:bg-gray-50 active:scale-95 transition-transform"
                                >
                                    {tile.char}
                                </button>
                            ))}
                        </div>

                        <div className="flex w-full gap-3">
                            <button 
                                onClick={handleResetTiles}
                                className="px-4 py-3 bg-gray-200 rounded-xl text-gray-600 font-bold"
                            >
                                重置
                            </button>
                            <button 
                                onClick={checkSpelling}
                                disabled={selectedTiles.length === 0 || feedback !== null}
                                className="flex-1 py-3 bg-indigo-jp-500 text-white rounded-xl font-bold shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                檢查
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {currentQ.options?.map((opt, i) => (
                            <button
                                key={i}
                                onClick={() => checkChoice(opt)}
                                disabled={feedback !== null}
                                className={`w-full p-4 rounded-xl text-left text-lg font-medium transition-all border-2 ${
                                    selectedOption === opt 
                                        ? feedback === 'correct' 
                                            ? 'bg-green-50 border-green-500 text-green-700' 
                                            : feedback === 'wrong' 
                                                ? 'bg-red-50 border-red-500 text-red-700'
                                                : 'bg-indigo-jp-50 border-indigo-jp-500'
                                        : 'bg-white border-transparent shadow-sm text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};
