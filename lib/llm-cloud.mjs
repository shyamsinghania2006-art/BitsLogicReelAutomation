// Cloud-native LLM module - replaces Claude Code CLI with API calls
// Supports Anthropic, OpenAI, and other providers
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
    }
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
    }
  }
};

// Default to Anthropic if no specific provider is set
const DEFAULT_PROVIDER = 'anthropic';

// Track API usage
let spent = 0;

export async function ask(prompt, { schema, system = "You are a sharp short-form video strategist. Be concrete.", model, tools = "", allow, cwd } = {}) {
  const config = cfg().models?.provider ? API_CONFIGS[cfg().models.provider] : API_CONFIGS[DEFAULT_PROVIDER];
  const apiKey = process.env[`API_KEY_${cfg().models.provider?.toUpperCase() || 'ANTHROPIC'}`] || process.env.ANTHROPIC_API_KEY;
  
  const modelName = model || cfg().models?.text || config.models.text;
  const response = await callAPI('messages', {
    model: modelName,
    max_tokens: 4000,
    system: system,
    messages: [{
      role: 'user',
      content: prompt
    }]
  }, config, apiKey);
  
  const content = response.content[0].text;
  spent += response.usage?.input_tokens * 0.000015 + response.usage?.output_tokens * 0.000075 || 0;
  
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
  const apiKey = process.env[`API_KEY_${cfg().models.provider?.toUpperCase() || 'ANTHROPIC'}`] || process.env.ANTHROPIC_API_KEY;
  
  const modelName = model || cfg().models?.video || config.models.video;
  
  // For complex work, we'll use a structured approach
  const response = await callAPI('messages', {
    model: modelName,
    max_tokens: 8000,
    system: "You are an expert video production assistant. Use tools to create and modify files.",
    messages: [{
      role: 'user',
      content: prompt
    }]
  }, config, apiKey);
  
  const content = response.content[0].text;
  spent += response.usage?.input_tokens * 0.000015 + response.usage?.output_tokens * 0.000075 || 0;
  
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
    throw new Error(`API call failed: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

export const costSoFar = () => spent;

// Enhanced ask function with tool support for video production
export async function askWithTools(prompt, { schema, system, tools = [], model, cwd } = {}) {
  const config = cfg().models?.provider ? API_CONFIGS[cfg().models.provider] : API_CONFIGS[DEFAULT_PROVIDER];
  const apiKey = process.env[`API_KEY_${cfg().models.provider?.toUpperCase() || 'ANTHROPIC'}`] || process.env.ANTHROPIC_API_KEY;
  
  const modelName = model || cfg().models?.text || config.models.text;
  
  const response = await callAPI('messages', {
    model: modelName,
    max_tokens: 4000,
    system: system || "You are a sharp short-form video strategist. Be concrete.",
    messages: [{
      role: 'user',
      content: prompt
    }],
    tools: tools.length > 0 ? tools : undefined,
    tool_choice: "auto"
  }, config, apiKey);
  
  spent += response.usage?.input_tokens * 0.000015 + response.usage?.output_tokens * 0.000075 || 0;
  
  return response;
}