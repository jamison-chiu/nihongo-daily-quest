export enum JLPTLevel {
  N5 = 'N5',
  N4 = 'N4',
  N3 = 'N3',
  N2 = 'N2',
  N1 = 'N1',
}

export interface UserSettings {
  level: JLPTLevel;
  vocabCount: number;
  grammarCount: number;
  apiKey?: string; // Stored in memory/context for this session if env var is missing, though we prioritize env
}

export interface Vocabulary {
  word: string;     // Kanji + Kana
  reading: string;  // Kana only (Hiragana/Katakana)
  romaji: string;   // Romanized reading
  meaning: string;  // Chinese meaning
  exampleSentence: string;
  exampleRomaji?: string; // Romanized reading of the example sentence
  exampleTranslation: string;
}

export interface Grammar {
  pattern: string;
  romaji: string;   // Romanized reading of the pattern
  meaning: string;  // Chinese meaning
  explanation: string;
  exampleSentence: string;
  exampleRomaji?: string; // Romanized reading of the example sentence
  exampleTranslation: string;
}

export interface DailyLesson {
  date: string;
  level: JLPTLevel;
  vocabularies: Vocabulary[];
  grammars: Grammar[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  LEARN = 'LEARN',
  QUIZ = 'QUIZ',
  SETTINGS = 'SETTINGS',
}

export type QuizType = 'VOCAB_SPELLING' | 'GRAMMAR_CHOICE';

export interface QuizQuestion {
  id: string;
  type: QuizType;
  question: string; // The prompt (e.g. meaning)
  answer: string;   // The correct answer (e.g. reading or pattern)
  options?: string[]; // For grammar choice or distractor tiles
  dataRef: Vocabulary | Grammar;
}