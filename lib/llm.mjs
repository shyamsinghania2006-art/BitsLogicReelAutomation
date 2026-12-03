// Cloud-native LLM module abstraction
// Supports multiple LLM providers: Groq, Anthropic, OpenAI, Hugging Face, and local Claude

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
    case 'huggingface':
      llmProvider = await importHuggingFace();
      break;
    case 'gemini':
      llmProvider = await importGemini();
      break;
    case 'groq':
    default:
      llmProvider = await importGroq();
      break;
  }
  
  return llmProvider;
}

async function importGroq() {
  const { ask: askGroq, work: workGroq, costSoFar: groqCost } = await import('./llm-groq.mjs');
  return { ask: askGroq, work: workGroq, costSoFar: groqCost };
}

async function importAnthropic() {
  try {
    const { ask: askAnthropic, work: workAnthropic, costSoFar: anthropicCost } = await import('./llm-anthropic.mjs');
    return { ask: askAnthropic, work: workAnthropic, costSoFar: anthropicCost };
  } catch (e) {
    console.warn('Anthropic LLM not available, falling back to Groq');
    return await importGroq();
  }
}

async function importOpenAI() {
  try {
    const { ask: askOpenAI, work: workOpenAI, costSoFar: openaiCost } = await import('./llm-openai.mjs');
    return { ask: askOpenAI, work: workOpenAI, costSoFar: openaiCost };
  } catch (e) {
    console.warn('OpenAI LLM not available, falling back to Groq');
    return await importGroq();
  }
}

async function importHuggingFace() {
  try {
    const { ask: askHuggingFace, work: workHuggingFace, costSoFar: huggingfaceCost } = await import('./llm-huggingface.mjs');
    return { ask: askHuggingFace, work: workHuggingFace, costSoFar: huggingfaceCost };
  } catch (e) {
    console.warn('Hugging Face LLM not available, falling back to Groq');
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