/**
 * Morse Provider Tests
 *
 * Tests the Morse provider implementation (OpenAI-compatible).
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorCodes } from '../../../src/providers/interface.js';

const mockCreate = vi.fn();

vi.mock('openai', () => {
  const mockOpenAI = vi.fn(function () {
    return {
      chat: {
        completions: {
          create: mockCreate,
        },
      },
    };
  });

  return {
    default: mockOpenAI,
  };
});

import OpenAI from 'openai';
import { morseProvider } from '../../../src/providers/morse.js';
import providerStreamNormalizer from '../../../src/async/providerStreamNormalizer.js';

async function* streamOf(chunks) {
  for (const chunk of chunks) {
    yield chunk;
  }
}

async function collect(generator) {
  const events = [];
  for await (const event of generator) {
    events.push(event);
  }
  return events;
}

const OK_RESPONSE = {
  choices: [
    {
      message: { role: 'assistant', content: 'ok' },
      finish_reason: 'stop',
    },
  ],
  usage: {},
  model: 'deepseek/deepseek-v4.1-flash',
};

const IMAGE_MESSAGE = {
  role: 'user',
  content: [
    { type: 'text', text: 'What is this?' },
    {
      type: 'image',
      source: { media_type: 'image/png', data: 'base64data' },
    },
  ],
};

describe('Morse Provider', () => {
  let mockConfig;

  beforeEach(() => {
    vi.clearAllMocks();
    mockCreate.mockResolvedValue(OK_RESPONSE);

    mockConfig = {
      apiKeys: {
        morse: 'sk_morse_test1234567890abcdefghij',
      },
    };
  });

  describe('Configuration', () => {
    it('should accept an sk_morse_ key', () => {
      expect(morseProvider.validateConfig(mockConfig)).toBe(true);
      expect(morseProvider.isAvailable(mockConfig)).toBe(true);
    });

    it.each([
      {},
      { apiKeys: {} },
      { apiKeys: { morse: '' } },
      { apiKeys: { morse: 'sk-1234567890abcdefghij' } },
      { apiKeys: { morse: 'ak_1234567890abcdefghij' } },
    ])('should reject %j', (config) => {
      expect(morseProvider.validateConfig(config)).toBe(false);
    });
  });

  describe('Model Catalog', () => {
    it('should advertise the five Morse models', () => {
      expect(Object.keys(morseProvider.getSupportedModels())).toEqual([
        'deepseek/deepseek-v4.1-flash',
        'z-ai/glm-5.3',
        'moonshotai/kimi-k3.1-pro',
        'qwen/qwen3-coder',
        'deepseek-ai/deepseek-v4.1-flash-uncensored',
      ]);
    });

    it('should default to deepseek/deepseek-v4.1-flash', () => {
      expect(morseProvider.defaultModel).toBe('deepseek/deepseek-v4.1-flash');
    });

    it('should resolve aliases to canonical IDs', () => {
      expect(morseProvider.getModelConfig('morse-glm').modelName).toBe(
        'z-ai/glm-5.3',
      );
      expect(morseProvider.getModelConfig('morse-uncensored').modelName).toBe(
        'deepseek-ai/deepseek-v4.1-flash-uncensored',
      );
    });

    it('should mark only the multimodal models as image-capable', () => {
      const models = morseProvider.getSupportedModels();
      expect(models['deepseek/deepseek-v4.1-flash'].supportsImages).toBe(true);
      expect(models['moonshotai/kimi-k3.1-pro'].supportsImages).toBe(true);
      expect(
        models['deepseek-ai/deepseek-v4.1-flash-uncensored'].supportsImages,
      ).toBe(true);
      expect(models['z-ai/glm-5.3'].supportsImages).toBe(false);
      expect(models['qwen/qwen3-coder'].supportsImages).toBe(false);
    });
  });

  describe('Request building', () => {
    it('should target the /v1 base URL', async () => {
      await morseProvider.invoke([{ role: 'user', content: 'Hello' }], {
        config: mockConfig,
      });

      expect(OpenAI).toHaveBeenCalledWith(
        expect.objectContaining({
          baseURL: 'https://inference.trymorse.ai/v1',
        }),
      );
      expect(mockCreate.mock.calls[0][0].model).toBe(
        'deepseek/deepseek-v4.1-flash',
      );
    });

    it('should cap max tokens to the model limit', async () => {
      await morseProvider.invoke([{ role: 'user', content: 'Hello' }], {
        model: 'qwen/qwen3-coder',
        maxTokens: 500000,
        config: mockConfig,
      });

      expect(mockCreate.mock.calls[0][0].max_tokens).toBe(65536);
    });

    it('should send images to the default model', async () => {
      await morseProvider.invoke([IMAGE_MESSAGE], { config: mockConfig });

      const content = mockCreate.mock.calls[0][0].messages[0].content;
      expect(content[1]).toMatchObject({ type: 'image_url' });
    });

    it('should reject images for a text-only model', async () => {
      await expect(
        morseProvider.invoke([IMAGE_MESSAGE], {
          model: 'z-ai/glm-5.3',
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_REQUEST,
        message: expect.stringContaining('does not support images'),
      });
      expect(mockCreate).not.toHaveBeenCalled();
    });
  });

  describe('Reasoning effort mapping', () => {
    async function effortSent(model, reasoning_effort) {
      await morseProvider.invoke([{ role: 'user', content: 'Hello' }], {
        model,
        reasoning_effort,
        config: mockConfig,
      });
      return mockCreate.mock.calls[0][0].reasoning_effort;
    }

    it.each([
      ['none', 'none'],
      ['minimal', 'low'],
      ['low', 'low'],
      ['medium', 'high'],
      ['high', 'high'],
      ['xhigh', 'max'],
      ['max', 'max'],
    ])('deepseek-v4.1-flash: %s → %s', async (requested, expected) => {
      expect(await effortSent('deepseek/deepseek-v4.1-flash', requested)).toBe(
        expected,
      );
    });

    it.each([
      ['none', 'low'],
      ['minimal', 'low'],
      ['medium', 'high'],
      ['xhigh', 'max'],
    ])('glm-5.3: %s → %s', async (requested, expected) => {
      expect(await effortSent('z-ai/glm-5.3', requested)).toBe(expected);
    });

    it('should omit reasoning_effort for a non-reasoning model', async () => {
      expect(await effortSent('qwen/qwen3-coder', 'high')).toBeUndefined();
    });

    it('should omit reasoning_effort for an unknown pass-through ID', async () => {
      expect(await effortSent('qwen/qwen3.6-35b-a3b', 'high')).toBeUndefined();
      expect(mockCreate.mock.calls[0][0].model).toBe('qwen/qwen3.6-35b-a3b');
    });
  });

  describe('Reasoning trace', () => {
    it('should surface non-streaming reasoning_content in metadata', async () => {
      mockCreate.mockResolvedValue({
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Final answer.',
              reasoning_content: 'Chain of thought.',
            },
            finish_reason: 'stop',
          },
        ],
        usage: {},
        model: 'deepseek/deepseek-v4.1-flash',
      });

      const result = await morseProvider.invoke(
        [{ role: 'user', content: 'Hello' }],
        { config: mockConfig },
      );

      expect(result.content).toBe('Final answer.');
      expect(result.metadata.provider).toBe('morse');
      expect(result.metadata.reasoning_content).toBe('Chain of thought.');
    });

    it('should stream reasoning as thinking and normalize it as morse', async () => {
      mockCreate.mockResolvedValue(
        streamOf([
          {
            choices: [
              { delta: { reasoning_content: 'thinking' }, finish_reason: null },
            ],
          },
          {
            choices: [{ delta: { content: 'answer' }, finish_reason: 'stop' }],
          },
          {
            choices: [],
            usage: { prompt_tokens: 5, completion_tokens: 7, total_tokens: 12 },
          },
        ]),
      );

      const generator = await morseProvider.invoke(
        [{ role: 'user', content: 'Hello' }],
        { stream: true, config: mockConfig },
      );
      const events = await collect(
        providerStreamNormalizer.normalize('morse', generator, {
          model: 'deepseek/deepseek-v4.1-flash',
        }),
      );

      const end = events.find((e) => e.type === 'end');
      expect(events.map((e) => e.provider)).toEqual(events.map(() => 'morse'));
      expect(events.some((e) => e.type === 'reasoning' || e.type === 'thinking')).toBe(true);
      expect(end.data.content).toBe('answer');
      expect(end.data.metadata.reasoning).toBe('thinking');
    });
  });

  describe('Error Handling', () => {
    it('should report a missing API key', async () => {
      await expect(
        morseProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: {},
        }),
      ).rejects.toThrow('Morse API key not configured');
    });

    it('should map 401 to INVALID_API_KEY', async () => {
      mockCreate.mockRejectedValueOnce({
        response: { status: 401, data: { error: { message: 'Invalid API key' } } },
      });

      await expect(
        morseProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({ code: ErrorCodes.INVALID_API_KEY });
    });
  });
});
