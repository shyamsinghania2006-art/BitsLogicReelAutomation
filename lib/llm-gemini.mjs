// Cloud-native LLM module - Google Gemini API
// Supports Google Gemini API (free tier available)

import { cfg } from './store.mjs';

// Gemini API configuration
const GEMINI_CONFIG = {
  base: 'https://generativelanguage.googleapis.com/v1beta',
  headers: (apiKey) => ({
    'Content-Type': 'application/json',
    'x-goog-api-key': apiKey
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
    throw new Error(`Gemini API call failed: ${response.status} - ${error}`);
  }
  
  return response.json();
}

export async function ask(prompt, { schema, system = "You are a sharp short-form video strategist. Be concrete.", model, tools = "", allow, cwd } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.text || 'gemini-1.5-pro-latest';
  
  const response = await callAPI('models/' + modelName + '/generateContent', {
    contents: [{
      role: 'user',
      parts: [{
        text: system + "\n\n" + prompt
      }]
    }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 4000
    }
  }, GEMINI_CONFIG, apiKey);
  
  const content = response.candidates[0]?.content?.parts[0]?.text || '';
  spent += (response.usage?.promptTokens || 0) * 0.000001 + (response.usage?.candidatesTokens || 0) * 0.000001 || 0;
  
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
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.video || 'gemini-1.5-pro-latest';
  
  const response = await callAPI('models/' + modelName + '/generateContent', {
    contents: [{
      role: 'system',
      parts: [{
        text: "You are an expert video production assistant. Use tools to create and modify files."
      }]
    }, {
      role: 'user',
      parts: [{
        text: prompt
      }]
    }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8000
    }
  }, GEMINI_CONFIG, apiKey);
  
  const content = response.candidates[0]?.content?.parts[0]?.text || '';
  spent += (response.usage?.promptTokens || 0) * 0.000001 + (response.usage?.candidatesTokens || 0) * 0.000001 || 0;
  
  return content;
}

export const costSoFar = () => spent;
