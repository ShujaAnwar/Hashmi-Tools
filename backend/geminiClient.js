'use strict';

/**
 * Shared server-side Google Gemini SDK helper using @google/genai Interactions API.
 * Strictly server-only — reads process.env.GEMINI_API_KEY.
 */

let cachedClient = null;
let cachedApiKey = null;

async function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured. Please add GEMINI_API_KEY in Settings > Secrets or .env.');
    err.statusCode = 503;
    throw err;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    const { GoogleGenAI } = await import('@google/genai');
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

/**
 * Call Gemini (default: gemini-helium) using ai.interactions.create with store: false.
 */
async function generateWithGemini({ prompt, systemInstruction, json = false, model = 'gemini-helium' }) {
  const ai = await getGeminiClient();
  const payload = {
    model,
    input: String(prompt || ''),
    store: false,
  };
  if (systemInstruction) {
    payload.system_instruction = String(systemInstruction);
  }
  if (json) {
    payload.response_format = { type: 'text', mime_type: 'application/json' };
  }

  const interaction = await ai.interactions.create(payload);
  const text = typeof interaction.output_text === 'string' ? interaction.output_text.trim() : '';
  if (!text) {
    const err = new Error('AI returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }
  return text;
}

module.exports = { getGeminiClient, generateWithGemini };
