
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export interface GameStateForAI {
  score: number;
  level: number;
  lines: number;
  boardHeight: number; // Highest filled row
  recentClear: boolean;
  gameOver: boolean;
}

export const getGeminiCommentary = async (state: GameStateForAI): Promise<string> => {
  try {
    const prompt = `
      You are an AI Tetris Coach in a futuristic neon-cyberpunk world. 
      The current game state is:
      - Score: ${state.score}
      - Level: ${state.level}
      - Lines Cleared: ${state.lines}
      - Board Difficulty: ${state.boardHeight > 15 ? 'Critical (High Stack)' : state.boardHeight > 10 ? 'Challenging' : 'Safe'}
      - Status: ${state.gameOver ? 'Game Over' : 'Active'}
      
      Provide a short (max 2 sentences) snarky, encouraging, or analytical comment. 
      Use cyberpunk/neon themes. Be concise.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
        maxOutputTokens: 60,
      },
    });

    return response.text?.trim() || "Keep stacking, Pilot.";
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "The neural link is flickering... stay focused.";
  }
};
