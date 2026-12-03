// Cloud-native LLM module abstraction
// Supports Groq as the primary provider

import { cfg } from './store.mjs';

let llmProvider = null;

async function importProvider() {
  if (llmProvider) return llmProvider;
  
  // Directly import Groq provider as it's the one with the verified secret
  const { ask: askGroq, work: workGroq, costSoFar: groqCost } = await import('./llm-groq.mjs');
  llmProvider = { ask: askGroq, work: workGroq, costSoFar: groqCost };
  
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
