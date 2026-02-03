
import { GoogleGenAI, Type } from "@google/genai";
import { SectionType, Question } from "../types";

export const extractTextFromImage = async (base64Data: string, mimeType: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = "You are an expert OCR and English exam specialist. Please extract all the text from this image of an English exam question, including the question body and all multiple-choice options (A, B, C, D). Return ONLY the extracted text exactly as it appears, maintaining the original structure.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: prompt }
        ]
      }
    });

    if (!response || !response.text) {
      throw new Error("Could not extract text from the image.");
    }

    return response.text;
  } catch (error) {
    console.error("OCR Error:", error);
    throw error;
  }
};

export const getDetailedExplanation = async (question: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `As a TEM-4 (Test for English Majors - Grade 4) exam expert, provide a comprehensive and professional explanation for the following English exam question:
  
  QUESTION:
  ${question}
  
  Please structure your response as follows:
  1. Knowledge Point: Identify whether this is Grammar, Vocabulary, Logic, or Culture.
  2. Answer Analysis: Explain why the correct answer is the best choice.
  3. Distractor Analysis: Explain why other options are incorrect.
  4. Mnemonic/Tips: Provide a helpful rule or tip for Chinese students to remember this point.
  
  Use professional yet accessible Chinese for the explanation.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "You are a professional TEM-4 exam tutor and English linguistic expert. You specialize in explaining complex grammar and vocabulary concepts to Chinese English major students.",
        temperature: 0.7,
      },
    });

    if (!response || !response.text) {
      throw new Error("Empty response from AI");
    }

    return response.text;
  } catch (error) {
    console.error("Gemini API Error (Explanation):", error);
    throw error;
  }
};

export const scoreEssay = async (prompt: string, essay: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const instruction = `As a senior TEM-4 writing examiner, evaluate the following essay based on the provided prompt. 
  Your grading should strictly follow these criteria:
  1. Content Relevance (内容相关性): Does it address all parts of the prompt?
  2. Content Sufficiency (内容充分性): Is the word count appropriate? Are ideas well-developed?
  3. Organization (组织结构): Is there a clear introduction, body, and conclusion? Are transitions smooth?
  4. Language Quality (语言质量): Grammar accuracy, vocabulary range, and academic tone.

  Provide a detailed report in Chinese, including an estimated score (out of 20 for argumentative or 10 for note-writing), detailed feedback for each criterion, and a 'Polished Version' (润色建议) to show how the student can improve.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ parts: [{ text: `PROMPT:\n${prompt}\n\nESSAY:\n${essay}\n\n${instruction}` }] }],
      config: {
        systemInstruction: "You are an official TEM-4 writing grader with 10 years of experience. You provide constructive, precise, and encouraging feedback to Chinese university students.",
        temperature: 0.5,
      },
    });

    return response.text || "评分系统异常，请稍后再试。";
  } catch (error) {
    console.error("Scoring Error:", error);
    throw error;
  }
};

export const generateVocabDetail = async (word: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [{ text: `Provide TEM-4 level details for the word: "${word}". Include Chinese meaning, 2 synonyms, and a high-quality practice sentence.` }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          meaning: { type: Type.STRING },
          synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
          example: { type: Type.STRING }
        },
        required: ["meaning", "synonyms", "example"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const generatePracticeQuestions = async (section: SectionType, count: number = 3): Promise<Question[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [{ parts: [{ text: `Generate ${count} authentic TEM-4 style questions for the ${section} section. Include complex options and explanations.` }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            type: { type: Type.STRING },
            content: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING },
            category: { type: Type.STRING },
          },
          required: ["id", "type", "content", "correctAnswer", "explanation", "category"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};
