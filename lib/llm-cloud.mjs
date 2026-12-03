// Cloud-native LLM module - replaces Claude Code CLI with API calls
// Supports Anthropic, OpenAI, and Groq
import { cfg } from './store.mjs';

// API client configuration
const API_CONFIGS = {
  anthropic: {
    base: 'https://api.anthropic.com',
    headers: (apiKey) => ({
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    }),
    models: {
      text: 'claude-3-sonnet-20240229',
      video: 'claude-3-opus-20240229'
    },
    pricing: { input: 0.000015, output: 0.000075 }
  },
  openai: {
    base: 'https://api.openai.com/v1',
    headers: (apiKey) => ({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    }),
    models: {
      text: 'gpt-4-turbo',
      video: 'gpt-4-turbo'
    },
    pricing: { input: 0.01, output: 0.03 }
  },
  groq: {
    base: 'https://api.groq.com/openai/v1',
    headers: (apiKey) => ({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    }),
    models: {
      text: 'llama3_8b_8192',
      video: 'llama3_70b_8192'
    },
    pricing: { input: 0.00059, output: 0.00079 }
  }
};

// Default to Groq for free tier
const DEFAULT_PROVIDER = 'groq';

// Track API usage
let spent = 0;

export async function ask(prompt, { schema, system = "You are a sharp short-form video strategist. Be concrete.", model, tools = "", allow, cwd } = {}) {
  const config = cfg().models?.provider ? API_CONFIGS[cfg().models.provider] : API_CONFIGS[DEFAULT_PROVIDER];
  const apiKey = process.env[`GROQ_API_KEY`] || process.env[`API_KEY_${cfg().models.provider?.toUpperCase() || 'GROQ'}`] || process.env.GROQ_API_KEY;
  
  const modelName = model || cfg().models?.text || config.models.text;
  const response = await callAPI('chat/completions', {
    model: modelName,
    max_tokens: 4000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  }, config, apiKey);
  
  const content = response.choices[0].message.content;
  spent += response.usage?.prompt_tokens * config.pricing.input + response.usage?.completion_tokens * config.pricing.output;
  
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
  const config = cfg().models?.provider ? API_CONFIGS[cfg().models.provider] : API_CONFIGS[DEFAULT_PROVIDER];
  const apiKey = process.env[`GROQ_API_KEY`] || process.env[`API_KEY_${cfg().models.provider?.toUpperCase() || 'GROQ'}`] || process.env.GROQ_API_KEY;
  
  const modelName = model || cfg().models?.video || config.models.video;
  
  // For complex work, we'll use a structured approach
  const response = await callAPI('chat/completions', {
    model: modelName,
    max_tokens: 8000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  }, config, apiKey);
  
  const content = response.choices[0].message.content;
  spent += response.usage?.prompt_tokens * config.pricing.input + response.usage?.completion_tokens * config.pricing.output;
  
  return content;
}

// Generic API caller
async function callAPI(endpoint, body, config, apiKey) {
  const url = `${config.base}/${endpoint}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: config.headers(apiKey),
    body: JSON.stringify(body)
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`API call failed: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
  }
  
  return response.json();
}

export const costSoFar = () => spent;

// Enhanced ask function with tool support for video production
export async function askWithTools(prompt, { schema, system, tools = [], model, cwd } = {}) {
  const config = cfg().models?.provider ? API_CONFIGS[cfg().models.provider] : API_CONFIGS[DEFAULT_PROVIDER];
  const apiKey = process.env[`GROQ_API_KEY`] || process.env[`API_KEY_${cfg().models.provider?.toUpperCase() || 'GROQ'}`] || process.env.GROQ_API_KEY;
  
  const modelName = model || cfg().models?.text || config.models.text;
  
  const response = await callAPI('chat/completions', {
    model: modelName,
    max_tokens: 4000,
    messages: [{
      role: 'user',
      content: prompt
    }],
    tools: tools.length > 0 ? tools : undefined,
    tool_choice: "auto"
  }, config, apiKey);
  
  spent += response.usage?.prompt_tokens * config.pricing.input + response.usage?.completion_tokens * config.pricing.output;
  
  return response;
}