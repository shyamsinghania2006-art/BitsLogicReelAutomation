// Cloud-native LLM module abstraction
// Supports multiple LLM providers: Groq, Anthropic, OpenAI, and local Claude

import { cfg } from './store.mjs';

let llmProvider = null;
let providerName = null;

async function importProvider() {
  const config = cfg().models?.provider || 'groq';
  
  if (providerName === config && llmProvider) {
    return llmProvider;
  }
  
  providerName = config;
  
  switch (config) {
    case 'anthropic':
      llmProvider = await importAnthropic();
      break;
    case 'openai':
      llmProvider = await importOpenAI();
      break;
    case 'groq':
    default:
      llmProvider = await importGroq();
      break;
  }
  
  return llmProvider;
}

async function importGroq() {
  const { ask as askGroq, work as workGroq, costSoFar as groqCost } = await import('./llm-groq.mjs');
  return { ask: askGroq, work: workGroq, costSoFar: groqCost };
}

async function importAnthropic() {
  try {
    const { ask as askAnthropic, work as workAnthropic, costSoFar as anthropicCost } = await import('./llm-anthropic.mjs');
    return { ask: askAnthropic, work: workAnthropic, costSoFar: anthropicCost };
  } catch (e) {
    console.warn('Anthropic LLM not available, falling back to Groq');
    return await importGroq();
  }
}

async function importOpenAI() {
  try {
    const { ask as askOpenAI, work as workOpenAI, costSoFar as openaiCost } = await import('./llm-openai.mjs');
    return { ask: askOpenAI, work: workOpenAI, costSoFar: openaiCost };
  } catch (e) {
    console.warn('OpenAI LLM not available, falling back to Groq');
    return await importGroq();
  }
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