// Cloud-native LLM module abstraction
// Supports Google Gemini as the primary provider

import { cfg } from './store.mjs';

let llmProvider = null;

async function importProvider() {
  if (llmProvider) return llmProvider;
  
  // Directly import Gemini provider (replaces Groq)
  const { ask: askGemini, work: workGemini, costSoFar: geminiCost } = await import('./llm-gemini.mjs');
  llmProvider = { ask: askGemini, work: workGemini, costSoFar: geminiCost };
  
  return llmProvider;
}

export async function ask(prompt, options = {}) {
  const provider = await importProvider();
  return await provider.ask(prompt, options);
}

export async function work(prompt, options = {}) {
  const provider = await importProvider();
  return await provider.work(prompt, options);
}

export async function costSoFar() {
  const provider = await importProvider();
  return await provider.costSoFar();
}
