// Cloud-native LLM module - Google Gemini API
import { GoogleGenerativeAI } from "@google/generative-ai";
import { cfg } from './store.mjs';

let genAI;
let spent = 0;

function init() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY environment variable not set");
  if (!genAI) genAI = new GoogleGenerativeAI(apiKey);
}

export async function ask(prompt, { schema, system, model } = {}) {
  init();
  const modelName = model || cfg().models?.text || "gemini-1.5-flash";
  const geminiModel = genAI.getGenerativeModel({ model: modelName, systemInstruction: system });

  const result = await geminiModel.generateContent(prompt);
  const response = await result.response;
  const content = response.text();
  
  // Basic token estimation
  spent += content.length * 0.000001; 
  
  if (schema) {
    try {
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/```\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : content;
      return JSON.parse(jsonStr.trim());
    } catch {
      return { structured_output: content };
    }
  }
  return content;
}

export async function work(prompt, { tools } = {}) {
  return ask(prompt, { system: "You are an expert video production assistant. Perform the requested task directly and return the result." });
}

export const costSoFar = () => spent;
