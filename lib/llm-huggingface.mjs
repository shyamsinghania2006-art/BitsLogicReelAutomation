// Cloud-native LLM module - Hugging Face API
// Supports Hugging Face Inference API (free tier available)

import { cfg } from './store.mjs';

// Hugging Face API configuration
const HUGGINGFACE_CONFIG = {
  base: 'https://api-inference.huggingface.co',
  headers: (apiKey) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  })
};

// Track API usage
let spent = 0;

async function callAPI(endpoint, body, config, apiKey) {
  const url = `${config.base}/${endpoint}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: config.headers(apiKey),
    body: JSON.stringify(body)
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Hugging Face API call failed: ${response.status} - ${error}`);
  }
  
  return response.json();
}

export async function ask(prompt, { schema, system = "You are a sharp short-form video strategist. Be concrete.", model, tools = "", allow, cwd } = {}) {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    throw new Error("HUGGINGFACE_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.text || 'mistralai/Mistral-7B-v0.1';
  
  const response = await callAPI('generate', {
    inputs: prompt,
    parameters: {
      max_new_tokens: 200,
      temperature: 0.7,
      do_sample: true
    }
  }, HUGGINGFACE_CONFIG, apiKey);
  
  const content = response[0]?.generated_text || response.generated_text || '';
  spent += (response.usage?.input_tokens || 0) * 0.000001 + (response.usage?.output_tokens || 0) * 0.000001 || 0;
  
  if (schema) {
    try {
      const parsed = JSON.parse(content);
      return parsed;
    } catch {
      return { structured_output: content };
    }
  }
  
  return content;
}

export async function work(prompt, { cwd, tools, model, addDirs = [] }) {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    throw new Error("HUGGINGFACE_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.video || 'mistralai/Mistral-7B-v0.1';
  
  const response = await callAPI('generate', {
    inputs: prompt,
    parameters: {
      max_new_tokens: 500,
      temperature: 0.7,
      do_sample: true
    }
  }, HUGGINGFACE_CONFIG, apiKey);
  
  const content = response[0]?.generated_text || response.generated_text || '';
  spent += (response.usage?.input_tokens || 0) * 0.000001 + (response.usage?.output_tokens || 0) * 0.000001 || 0;
  
  return content;
}

export const costSoFar = () => spent;
