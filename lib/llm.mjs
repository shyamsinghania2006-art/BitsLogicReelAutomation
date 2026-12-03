// The "brain" for every agent: Cloud Groq API mode
import { cfg } from "./store.mjs";
import { ask as askGroq, work as workGroq, costSoFar as groqCost } from "./llm-groq.mjs";

export async function ask(prompt, options = {}) {
  return await askGroq(prompt, options);
}

export async function work(prompt, options = {}) {
  return await workGroq(prompt, options);
}

export const costSoFar = () => groqCost();