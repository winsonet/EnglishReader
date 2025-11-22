import { GoogleGenAI, Type } from "@google/genai";
import { DictionaryData } from '../types';

const apiKey = process.env.API_KEY || '';

export const lookupWord = async (word: string, contextSentence: string): Promise<DictionaryData> => {
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      word: { type: Type.STRING, description: "The word being defined" },
      definition: { type: Type.STRING, description: "A simple, concise definition suitable for an English learner." },
      partOfSpeech: { type: Type.STRING, description: "e.g., Noun, Verb, Adjective" },
      phonetic: { type: Type.STRING, description: "IPA phonetic transcription if available, otherwise standard phonetic spelling." },
      exampleSentence: { type: Type.STRING, description: "A new example sentence using the word." },
    },
    required: ["word", "definition", "partOfSpeech", "exampleSentence"],
  };

  const prompt = `
    Define the word "${word}" in the context of the following sentence: "${contextSentence}".
    Provide the definition, part of speech, phonetic pronunciation, and a new example sentence.
    Ensure the definition fits the specific context provided.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as DictionaryData;
    } else {
      throw new Error("No text returned from Gemini");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to fetch definition.");
  }
};