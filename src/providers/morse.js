/**
 * Morse Provider
 *
 * Provider implementation for Morse models using its OpenAI-compatible
 * Chat Completions API.
 * Implements the unified interface: async invoke(messages, options) => { content, stop_reason, rawResponse }
 *
 * Morse serves open-weight models with zero data retention. Model IDs keep the
 * `vendor/model` form; the `morse:` namespace keeps a slug off OpenRouter.
 */

import { createOpenAICompatibleProvider } from './openai-compatible.js';
import { debugLog } from '../utils/console.js';
import { clampReasoningEffort } from '../utils/reasoningEffort.js';

// `reasoningTiers` lists the depths each model accepts, from the public
// GET https://inference.trymorse.ai/v1/models catalog.
const SUPPORTED_MODELS = {
  'deepseek/deepseek-v4.1-flash': {
    modelName: 'deepseek/deepseek-v4.1-flash',
    friendlyName: 'DeepSeek V4.1 Flash (Morse)',
    contextWindow: 1048576,
    maxOutputTokens: 1000000,
    supportsStreaming: true,
    supportsImages: true,
    supportsWebSearch: false,
    supportsReasoning: true,
    reasoningTiers: ['none', 'low', 'high', 'max'],
    supportsJsonOutput: true,
    supportsFunctionCalling: true,
    timeout: 900000,
    description:
      'DeepSeek V4.1 Flash - reasoning model with image input and 1M context',
    aliases: ['morse-flash'],
  },
  'z-ai/glm-5.3': {
    modelName: 'z-ai/glm-5.3',
    friendlyName: 'GLM 5.3 (Morse)',
    contextWindow: 1048576,
    maxOutputTokens: 1048575,
    supportsStreaming: true,
    supportsImages: false, // Text-only
    supportsWebSearch: false,
    supportsReasoning: true,
    // Cannot disable reasoning: `none` clamps up to `low`.
    reasoningTiers: ['low', 'high', 'max'],
    supportsJsonOutput: true,
    supportsFunctionCalling: true,
    timeout: 1800000,
    description: 'GLM 5.3 - text-only reasoning model with 1M context',
    aliases: ['morse-glm'],
  },
  'moonshotai/kimi-k3.1-pro': {
    modelName: 'moonshotai/kimi-k3.1-pro',
    friendlyName: 'Kimi K3.1 Pro (Morse)',
    contextWindow: 1048576,
    maxOutputTokens: 1048576,
    supportsStreaming: true,
    supportsImages: true,
    supportsWebSearch: false,
    supportsReasoning: true,
    reasoningTiers: ['none', 'low', 'high', 'max'],
    supportsJsonOutput: true,
    supportsFunctionCalling: true,
    timeout: 1800000,
    description:
      'Kimi K3.1 Pro - reasoning model with image input and 1M context',
    aliases: ['morse-kimi'],
  },
  'qwen/qwen3-coder': {
    modelName: 'qwen/qwen3-coder',
    friendlyName: 'Qwen3 Coder 480B A35B (Morse)',
    contextWindow: 262144,
    maxOutputTokens: 65536,
    supportsStreaming: true,
    supportsImages: false, // Text-only
    supportsWebSearch: false,
    supportsReasoning: false,
    supportsJsonOutput: true,
    supportsFunctionCalling: true,
    timeout: 900000,
    description: 'Qwen3 Coder 480B A35B - coding model with 256K context',
    aliases: ['morse-coder'],
  },
  'deepseek-ai/deepseek-v4.1-flash-uncensored': {
    modelName: 'deepseek-ai/deepseek-v4.1-flash-uncensored',
    friendlyName: 'DeepSeek V4.1 Flash Uncensored (Morse)',
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    supportsStreaming: true,
    supportsImages: true,
    supportsWebSearch: false,
    supportsReasoning: true,
    reasoningTiers: ['none', 'low', 'high', 'max'],
    supportsJsonOutput: false,
    supportsFunctionCalling: true,
    timeout: 900000,
    description:
      'DeepSeek V4.1 Flash Uncensored - uncensored reasoning model with image input and 1M context',
    aliases: ['morse-uncensored'],
  },
};

/**
 * Morse API keys are issued as `sk_morse_...` tokens.
 */
function validateApiKey(apiKey) {
  if (!apiKey || typeof apiKey !== 'string') {
    return false;
  }

  return apiKey.startsWith('sk_morse_') && apiKey.length > 10;
}

/**
 * Attach `reasoning_effort` clamped onto the tiers the resolved model runs.
 * Capability-gated: an unknown pass-through ID never receives the field and
 * runs at the server's default depth.
 */
async function transformRequest(requestPayload, context = {}) {
  const { modelConfig, reasoningEffort } = context;

  if (modelConfig?.supportsReasoning && reasoningEffort) {
    requestPayload.reasoning_effort = clampReasoningEffort(
      reasoningEffort,
      modelConfig.reasoningTiers,
    );
  }

  debugLog('[Morse] Request payload prepared');
  return requestPayload;
}

export const morseProvider = createOpenAICompatibleProvider({
  baseURL: 'https://inference.trymorse.ai/v1',
  providerName: 'Morse',
  supportedModels: SUPPORTED_MODELS,
  defaultModel: 'deepseek/deepseek-v4.1-flash',
  validateApiKey,
  transformRequest,
});
