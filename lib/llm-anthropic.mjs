// Cloud-native LLM module - Anthropic API
// Supports Anthropic Claude models

import { cfg } from './store.mjs';

// Anthropic API configuration
const ANTHROPIC_CONFIG = {
  base: 'https://api.anthropic.com/v1',
  headers: (apiKey) => ({
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01'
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
    throw new Error(`Anthropic API call failed: ${response.status} - ${error}`);
  }
  
  return response.json();
}

export async function ask(prompt, { schema, system = "You are a sharp short-form video strategist. Be concrete.", model, tools = "", allow, cwd } = {}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.text || ANTHROPIC_CONFIG.models?.text || 'claude-3-opus-20240229';
  
  const requestBody = {
    model: modelName,
    messages: [{
      role: 'system',
      content: system
    }, {
      role: 'user',
      content: prompt
    }],
    temperature: 0.7,
    max_tokens: 4000
  };
  
  if (tools && tools.length > 0) {
    requestBody.tools = tools;
    requestBody.tool_choice = "auto";
  }

  const response = await callAPI('messages', requestBody, ANTHROPIC_CONFIG, apiKey);
  
  const content = response.content[0].text;
  spent += (response.usage?.input_tokens || 0) * 0.000003 + (response.usage?.output_tokens || 0) * 0.000015 || 0;
  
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
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.video || 'claude-3-opus-20240229';
  
  // For complex work, we'll use a structured approach
  const response = await callAPI('messages', {
    model: modelName,
    messages: [{
      role: 'system',
      content: "You are an expert video production assistant. Use tools to create and modify files."
    }, {
      role: 'user',
      content: prompt
    }],
    temperature: 0.7,
    max_tokens: 8000
  }, ANTHROPIC_CONFIG, apiKey);
  
  const content = response.content[0].text;
  spent += (response.usage?.input_tokens || 0) * 0.000003 + (response.usage?.output_tokens || 0) * 0.000015 || 0;
  
  return content;
}

export const costSoFar = () => spent;

// Enhanced ask function with tool support for video production
export async function askWithTools(prompt, { schema, system, tools = [], model, cwd } = {}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable not set");
  }

  const modelName = model || cfg().models?.text || 'claude-3-opus-20240229';
  
  const requestBody = {
    model: modelName,
    messages: [{
      role: 'system',
      content: system || "You are a sharp short-form video strategist. Be concrete."
    }, {
      role: 'user',
      content: prompt
    }],
    temperature: 0.7,
    max_tokens: 4000
  };
  
  if (tools && tools.length > 0) {
    requestBody.tools = tools;
    requestBody.tool_choice = "auto";
  }

  const response = await callAPI('messages', requestBody, ANTHROPIC_CONFIG, apiKey);
  
  spent += (response.usage?.input_tokens || 0) * 0.000003 + (response.usage?.output_tokens || 0) * 0.000015 || 0;
  
  return response;
}