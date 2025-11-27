import { GoogleGenAI, Type, Schema } from "@google/genai";
import { JLPTLevel, DailyLesson } from "../types";

const getApiKey = (): string => {
  // Prioritize environment variable, can add fallback logic if needed
  const key = process.env.API_KEY;
  if (!key) {
    console.warn("API Key not found in process.env");
    return "";
  }
  return key;
};

export const generateLesson = async (
  level: JLPTLevel,
  vocabCount: number,
  grammarCount: number
): Promise<DailyLesson> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("請先設定 API Key");
  }

  const ai = new GoogleGenAI({ apiKey });

  const vocabSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      word: { type: Type.STRING, description: "The Japanese word (Kanji if applicable)" },
      reading: { type: Type.STRING, description: "The reading in Hiragana/Katakana" },
      romaji: { type: Type.STRING, description: "The standard Romaji reading (e.g., 'watashi')" },
      meaning: { type: Type.STRING, description: "Traditional Chinese meaning" },
      exampleSentence: { type: Type.STRING, description: "A Japanese example sentence using the word" },
      exampleRomaji: { type: Type.STRING, description: "Romaji reading of the example sentence" },
      exampleTranslation: { type: Type.STRING, description: "Traditional Chinese translation of the example" },
    },
    required: ["word", "reading", "romaji", "meaning", "exampleSentence", "exampleRomaji", "exampleTranslation"],
  };

  const grammarSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      pattern: { type: Type.STRING, description: "The grammar pattern" },
      romaji: { type: Type.STRING, description: "Romaji reading of the grammar pattern" },
      meaning: { type: Type.STRING, description: "Traditional Chinese meaning of the pattern" },
      explanation: { type: Type.STRING, description: "Short explanation in Traditional Chinese" },
      exampleSentence: { type: Type.STRING, description: "A Japanese example sentence" },
      exampleRomaji: { type: Type.STRING, description: "Romaji reading of the example sentence" },
      exampleTranslation: { type: Type.STRING, description: "Traditional Chinese translation" },
    },
    required: ["pattern", "romaji", "meaning", "explanation", "exampleSentence", "exampleRomaji", "exampleTranslation"],
  };

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      vocabularies: {
        type: Type.ARRAY,
        items: vocabSchema,
      },
      grammars: {
        type: Type.ARRAY,
        items: grammarSchema,
      },
    },
    required: ["vocabularies", "grammars"],
  };

  const prompt = `
    Generate a Japanese lesson for JLPT Level ${level}.
    I need exactly ${vocabCount} vocabulary words and ${grammarCount} grammar points suitable for this level.
    The output must be in Traditional Chinese (for meanings/explanations).
    Include Romaji for pronunciation help, including for the example sentences.
    Ensure the examples are natural and suitable for the level.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7, // Slightly creative for examples, but structured
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }

    const data = JSON.parse(text);
    
    return {
      date: new Date().toISOString().split('T')[0],
      level,
      vocabularies: data.vocabularies,
      grammars: data.grammars,
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};