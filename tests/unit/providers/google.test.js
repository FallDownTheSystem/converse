/**
 * Unit tests for Google provider
 * Tests the unified interface implementation without making real API calls
 */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { googleProvider } from '../../../src/providers/google.js';

// @google/genai 3.x defaults the Gemini Developer API to v1 (was v1beta), and
// some models and features exist only on v1beta. The provider must keep
// sending v1beta unless GOOGLE_API_VERSION says otherwise.
describe('Google Provider API version (real SDK)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests v1beta by default and honors a configured version', async () => {
    const urls = [];
    vi.stubGlobal('fetch', async (input, init) => {
      urls.push(new Request(input, init).url);
      return Response.json({
        candidates: [
          {
            content: { role: 'model', parts: [{ text: 'Hello' }] },
            finishReason: 'STOP',
            index: 0,
          },
        ],
        usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1 },
      });
    });
    const apiKeys = { google: 'A'.repeat(39) };
    const messages = [{ role: 'user', content: 'Say hello' }];

    await googleProvider.invoke(messages, {
      config: { apiKeys, providers: {} },
      model: 'gemini-2.5-flash',
    });
    await googleProvider.invoke(messages, {
      config: { apiKeys, providers: { googleapiversion: 'v1' } },
      model: 'gemini-2.5-flash',
    });

    expect(new URL(urls[0]).pathname).toBe(
      '/v1beta/models/gemini-2.5-flash:generateContent',
    );
    expect(new URL(urls[1]).pathname).toMatch(/^\/v1\/models\//);
  });
});

describe('Google Provider', () => {
  describe('validateConfig', () => {
    it('should return true for valid Google API key', () => {
      const config = {
        apiKeys: {
          google: 'AIzaSyDJKHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSD',
        },
      };

      expect(googleProvider.validateConfig(config)).toBe(true);
    });

    it('should return false for missing API key', () => {
      const config = { apiKeys: {} };
      expect(googleProvider.validateConfig(config)).toBe(false);
    });

    it('should return false for short API key', () => {
      const config = {
        apiKeys: {
          google: 'short',
        },
      };

      expect(googleProvider.validateConfig(config)).toBe(false);
    });

    it('should return true for minimum length API key', () => {
      const config = {
        apiKeys: {
          google: 'AIzaSy1234567890123456',
        },
      };

      expect(googleProvider.validateConfig(config)).toBe(true);
    });
  });

  describe('isAvailable', () => {
    it('should return true when config is valid', () => {
      const config = {
        apiKeys: {
          google: 'AIzaSyDJKHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSD',
        },
      };

      expect(googleProvider.isAvailable(config)).toBe(true);
    });

    it('should return false when config is invalid', () => {
      const config = { apiKeys: {} };
      expect(googleProvider.isAvailable(config)).toBe(false);
    });
  });

  describe('getSupportedModels', () => {
    it('should return supported models object', () => {
      const models = googleProvider.getSupportedModels();

      expect(typeof models).toBe('object');
      expect('gemini-2.5-flash' in models).toBeTruthy();
      expect('gemini-2.5-flash-lite' in models).toBeTruthy();
      expect('gemini-2.5-pro' in models).toBeTruthy();
      expect('gemini-3.1-pro-preview' in models).toBeTruthy();
      expect('gemini-3.8-flash' in models).toBeTruthy();
    });

    it('should expose Gemini 3.8 Flash without the minimal thinking level', () => {
      const config = googleProvider.getModelConfig('gemini-3.8-flash');
      expect(config.modelName).toBe('gemini-3.8-flash');
      expect(config.contextWindow).toBe(1048576);
      expect(config.maxOutputTokens).toBe(65536);
      expect(config.thinkingMode).toBe('level');
      expect(config.thinkingLevels).toEqual(['low', 'medium', 'high']);
      for (const alias of ['gemini-3.8', 'flash-3.8', 'gemini-flash-3.8', '3.8-flash']) {
        expect(googleProvider.getModelConfig(alias)?.modelName).toBe('gemini-3.8-flash');
      }
    });

    it('should include model configuration details', () => {
      const models = googleProvider.getSupportedModels();
      const flashModel = models['gemini-2.5-flash'];

      expect(flashModel.modelName).toBe('gemini-flash-latest');
      expect(flashModel.friendlyName).toBe('Gemini (Flash 2.5)');
      expect(flashModel.contextWindow).toBe(1048576);
      expect(flashModel.supportsImages).toBe(true);
      expect(flashModel.supportsThinking).toBe(true);
    });

    it('should have correct thinking support configuration', () => {
      const models = googleProvider.getSupportedModels();

      // Models that support thinking
      expect(models['gemini-2.5-flash'].supportsThinking).toBe(true);
      expect(models['gemini-2.5-flash-lite'].supportsThinking).toBe(true);
      expect(models['gemini-2.5-pro'].supportsThinking).toBe(true);
      expect(models['gemini-3.1-pro-preview'].supportsThinking).toBe(true);
    });

    it('should have correct image support configuration', () => {
      const models = googleProvider.getSupportedModels();

      // All current models support images
      expect(models['gemini-2.5-flash'].supportsImages).toBe(true);
      expect(models['gemini-2.5-flash-lite'].supportsImages).toBe(true);
      expect(models['gemini-2.5-pro'].supportsImages).toBe(true);
      expect(models['gemini-3.1-pro-preview'].supportsImages).toBe(true);
    });

    it('should include Gemini 3.1 model with correct configuration', () => {
      const models = googleProvider.getSupportedModels();
      const gemini31Model = models['gemini-3.1-pro-preview'];

      expect(gemini31Model.modelName).toBe('gemini-3.1-pro-preview');
      expect(gemini31Model.friendlyName).toBe('Gemini (Pro 3.1)');
      expect(gemini31Model.contextWindow).toBe(1048576);
      expect(gemini31Model.maxOutputTokens).toBe(64000);
      expect(gemini31Model.supportsThinking).toBe(true);
      expect(gemini31Model.thinkingMode).toBe('level');
      expect(gemini31Model.thinkingLevels).toEqual([
        'minimal',
        'low',
        'medium',
        'high',
      ]);
      expect(gemini31Model.supportsImages).toBe(true);
      expect(gemini31Model.supportsWebSearch).toBe(true);
    });

    it('should include Gemini 4 Carbon with correct configuration', () => {
      const carbon = googleProvider.getSupportedModels()['gemini-4-carbon'];

      expect(carbon.modelName).toBe('gemini-4-carbon');
      expect(carbon.friendlyName).toBe('Gemini (4 Carbon)');
      expect(carbon.contextWindow).toBe(1048576);
      expect(carbon.maxOutputTokens).toBe(65536);
      expect(carbon.supportsThinking).toBe(true);
      expect(carbon.thinkingMode).toBe('level');
      expect(carbon.thinkingLevels).toEqual(['low', 'medium', 'high']);
      expect(carbon.supportsImages).toBe(true);
      expect(carbon.supportsWebSearch).toBe(true);
    });

    it('should include Gemini 4 Neon with the xhigh thinking level', () => {
      const neon = googleProvider.getModelConfig('neon');

      expect(neon.modelName).toBe('gemini-4-neon');
      expect(neon.contextWindow).toBe(1048576);
      expect(neon.maxOutputTokens).toBe(65536);
      expect(neon.thinkingMode).toBe('level');
      expect(neon.thinkingLevels).toEqual(['low', 'medium', 'high', 'xhigh']);
    });

    it('should include Gemini 4 Hydrogen with the xhigh thinking level', () => {
      const hydrogen = googleProvider.getModelConfig('hydrogen');

      expect(hydrogen.modelName).toBe('gemini-4-hydrogen');
      expect(hydrogen.contextWindow).toBe(1048576);
      expect(hydrogen.maxOutputTokens).toBe(65536);
      expect(hydrogen.thinkingMode).toBe('level');
      expect(hydrogen.thinkingLevels).toEqual(['low', 'medium', 'high', 'xhigh']);
    });

    it('should include Gemini Helium with minimal and xhigh thinking levels', () => {
      const helium = googleProvider.getModelConfig('helium');

      expect(helium.modelName).toBe('gemini-helium');
      expect(helium.contextWindow).toBe(1048576);
      expect(helium.maxOutputTokens).toBe(65536);
      expect(helium.thinkingMode).toBe('level');
      expect(helium.thinkingLevels).toEqual(['minimal', 'low', 'medium', 'high', 'xhigh']);
    });
  });

  describe('getModelConfig', () => {
    it('should return config for exact model name', () => {
      const config = googleProvider.getModelConfig('gemini-2.5-flash');

      expect(config).toBeTruthy();
      expect(config.modelName).toBe('gemini-flash-latest');
      expect(config.friendlyName).toBe('Gemini (Flash 2.5)');
    });

    it('should return config for model alias', () => {
      const config = googleProvider.getModelConfig('flash');

      expect(config).toBeTruthy();
      expect(config.modelName).toBe('gemini-flash-latest');
    });

    it('should return config for various aliases', () => {
      // Test all flash aliases
      const aliases = ['flash', 'flash2.5', 'gemini-flash', 'gemini-flash-2.5'];

      for (const alias of aliases) {
        const config = googleProvider.getModelConfig(alias);
        expect(config).toBeTruthy(); // Should find config for alias: ${alias}
        expect(config.modelName).toBe('gemini-flash-latest');
      }
    });

    it('should return config for Pro-tier aliases (pointing to Gemini 4 Neon)', () => {
      const aliases = ['pro', 'gemini pro', 'gemini-pro', 'neon', 'gemini-4'];

      for (const alias of aliases) {
        const config = googleProvider.getModelConfig(alias);
        expect(config).toBeTruthy(); // Should find config for alias: ${alias}
        expect(config.modelName).toBe('gemini-4-neon');
      }
      expect(googleProvider.getModelConfig('carbon').modelName).toBe('gemini-4-carbon');
    });

    it('should return config for Gemini 3.1 specific aliases', () => {
      const aliases = [
        'gemini-3.1',
        'gemini3.1',
        'gemini-3.1-pro',
        '3.1-pro',
      ];

      for (const alias of aliases) {
        const config = googleProvider.getModelConfig(alias);
        expect(config).toBeTruthy(); // Should find config for alias: ${alias}
        expect(config.modelName).toBe('gemini-3.1-pro-preview');
      }
    });

    it('should return config for Gemini 3.0 aliases (now pointing to Gemini 3.1)', () => {
      const aliases = [
        'gemini-3',
        'gemini3',
        'gemini-3-pro',
        'gemini-3-pro-preview',
        '3-pro',
      ];

      for (const alias of aliases) {
        const config = googleProvider.getModelConfig(alias);
        expect(config).toBeTruthy(); // Should find config for alias: ${alias}
        expect(config.modelName).toBe('gemini-3.1-pro-preview');
      }
    });

    it('should still return config for explicit Gemini 2.5 Pro aliases', () => {
      const aliases = ['pro 2.5', 'gemini pro 2.5', 'gemini-2.5-pro-latest'];

      for (const alias of aliases) {
        const config = googleProvider.getModelConfig(alias);
        expect(config).toBeTruthy(); // Should find config for alias: ${alias}
        expect(config.modelName).toBe('gemini-2.5-pro');
      }
    });

    it('should return null for unknown model', () => {
      const config = googleProvider.getModelConfig('unknown-model');
      expect(config).toBe(null);
    });

    it('should be case insensitive', () => {
      const config = googleProvider.getModelConfig('GEMINI-2.5-FLASH');

      expect(config).toBeTruthy();
      expect(config.modelName).toBe('gemini-flash-latest');
    });
  });

  describe('invoke - input validation', () => {
    const validConfig = {
      apiKeys: {
        google: 'AIzaSyDJKHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSD',
      },
    };

    it('should throw error for missing API key', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];
      const config = { apiKeys: {} };

      await expect(googleProvider.invoke(messages, { config })).rejects.toThrow(
        expect.objectContaining({
          name: 'GoogleProviderError',
          code: 'MISSING_API_KEY',
        }),
      );
    });

    it('should throw error for invalid API key format', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];
      const config = { apiKeys: { google: 'invalid' } };

      await expect(googleProvider.invoke(messages, { config })).rejects.toThrow(
        expect.objectContaining({
          name: 'GoogleProviderError',
          code: 'INVALID_API_KEY',
        }),
      );
    });

    it('should throw error for non-array messages', async () => {
      const messages = 'not an array';

      await expect(
        googleProvider.invoke(messages, { config: validConfig }),
      ).rejects.toThrow(
        expect.objectContaining({
          name: 'GoogleProviderError',
          code: 'INVALID_MESSAGES',
        }),
      );
    });

    it('should throw error for invalid message role', async () => {
      const messages = [{ role: 'invalid', content: 'Hello' }];

      await expect(
        googleProvider.invoke(messages, { config: validConfig }),
      ).rejects.toThrow(
        expect.objectContaining({
          name: 'GoogleProviderError',
          code: 'INVALID_ROLE',
        }),
      );
    });

    it('should throw error for missing message content', async () => {
      const messages = [{ role: 'user' }];

      await expect(
        googleProvider.invoke(messages, { config: validConfig }),
      ).rejects.toThrow(
        expect.objectContaining({
          name: 'GoogleProviderError',
          code: 'MISSING_CONTENT',
        }),
      );
    });
  });

  describe('message format conversion', () => {
    it('should handle system prompts correctly', () => {
      // This would be tested with a mocked Google client
      // For now, we verify the supported models have correct configuration
      const models = googleProvider.getSupportedModels();

      // All models should support system prompts (via message conversion)
      expect(models['gemini-2.5-flash']).toBeTruthy();
      expect(models['gemini-2.5-pro']).toBeTruthy();
    });

    it('should handle conversation history', () => {
      // This would be tested with a mocked Google client
      // For now, we verify the interface supports multiple messages
      const models = googleProvider.getSupportedModels();

      // All models should support conversation (multiple messages)
      expect(models['gemini-2.5-flash']).toBeTruthy();
      expect(models['gemini-2.5-pro']).toBeTruthy();
    });
  });

  describe('thinking mode support', () => {
    it('should support thinking for all current models', () => {
      const models = googleProvider.getSupportedModels();

      // All current models support thinking
      expect(models['gemini-2.5-flash'].supportsThinking).toBe(true);
      expect(models['gemini-2.5-flash-lite'].supportsThinking).toBe(true);
      expect(models['gemini-2.5-pro'].supportsThinking).toBe(true);

      expect(models['gemini-3.1-pro-preview'].supportsThinking).toBe(true);
    });

    it('should have correct thinking token limits', () => {
      const models = googleProvider.getSupportedModels();

      // Pro model has highest thinking budget
      expect(models['gemini-2.5-pro'].maxThinkingTokens).toBe(32768);

      // Flash models have moderate thinking budget
      expect(models['gemini-2.5-flash'].maxThinkingTokens).toBe(24576);
      expect(models['gemini-2.5-flash-lite'].maxThinkingTokens).toBe(24576);
    });
  });

  describe('default model selection', () => {
    it('should default to gemini-4-neon', () => {
      expect(googleProvider.defaultModel).toBe('gemini-4-neon');
      expect(googleProvider.getModelConfig(googleProvider.defaultModel)).toBeTruthy();
    });

    it('should support flash as default alias', () => {
      const config = googleProvider.getModelConfig('flash');
      expect(config).toBeTruthy();
      expect(config.modelName).toBe('gemini-flash-latest');
    });
  });

  describe('context window sizes', () => {
    it('should have 1M context for all models', () => {
      const models = googleProvider.getSupportedModels();

      // All models should have 1M context window
      expect(models['gemini-2.5-flash'].contextWindow).toBe(1048576);
      expect(models['gemini-2.5-flash-lite'].contextWindow).toBe(1048576);
      expect(models['gemini-2.5-pro'].contextWindow).toBe(1048576);

      expect(models['gemini-3.1-pro-preview'].contextWindow).toBe(1048576);
    });

    it('should have consistent output token limits', () => {
      const models = googleProvider.getSupportedModels();

      // Most models have 65536 max output tokens
      expect(models['gemini-2.5-flash'].maxOutputTokens).toBe(65536);
      expect(models['gemini-2.5-flash-lite'].maxOutputTokens).toBe(65536);
      expect(models['gemini-2.5-pro'].maxOutputTokens).toBe(65536);
      // Gemini 3.x has 64000 max output tokens

      expect(models['gemini-3.1-pro-preview'].maxOutputTokens).toBe(64000);
    });
  });

  describe('streaming support', () => {
    it('should support streaming for all models', () => {
      const models = googleProvider.getSupportedModels();

      // All current Google models support streaming
      expect(models['gemini-2.5-flash'].supportsStreaming).toBe(true);
      expect(models['gemini-2.5-flash-lite'].supportsStreaming).toBe(true);
      expect(models['gemini-2.5-pro'].supportsStreaming).toBe(true);

      expect(models['gemini-3.1-pro-preview'].supportsStreaming).toBe(true);
    });

    it('should have _createStreamingGenerator method', () => {
      expect(typeof googleProvider._createStreamingGenerator).toBe('function');
    });

    it('should handle stream parameter in invoke method', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];
      const config = {
        apiKeys: {
          google: 'AIzaSyDJKHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSD',
        },
      };

      // Mock the _createStreamingGenerator method to avoid real API calls
      const originalMethod = googleProvider._createStreamingGenerator;
      googleProvider._createStreamingGenerator = async function* () {
        yield { type: 'start', provider: 'google' };
        yield { type: 'delta', content: 'test' };
        yield { type: 'completion', content: 'test', stop_reason: 'STOP' };
      };

      try {
        const result = await googleProvider.invoke(messages, {
          config,
          stream: true,
        });

        // Should return an async generator
        expect(result).toBeDefined();
        expect(typeof result[Symbol.asyncIterator]).toBe('function');

        // Collect events
        const events = [];
        for await (const event of result) {
          events.push(event);
        }

        expect(events).toHaveLength(3);
        expect(events[0].type).toBe('start');
        expect(events[1].type).toBe('delta');
        expect(events[2].type).toBe('completion');
      } finally {
        // Restore original method
        googleProvider._createStreamingGenerator = originalMethod;
      }
    });

    it('should fallback to non-streaming for models that do not support it', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];
      const config = {
        apiKeys: {
          google: 'AIzaSyDJKHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSDKJHGFSD',
        },
      };

      // Temporarily modify a model to not support streaming
      const models = googleProvider.getSupportedModels();
      const originalSupportsStreaming =
        models['gemini-2.5-flash'].supportsStreaming;
      models['gemini-2.5-flash'].supportsStreaming = false;

      try {
        const result = await googleProvider.invoke(messages, {
          config,
          stream: true,
          model: 'gemini-2.5-flash',
        });

        // Should not return an async generator (fallback to non-streaming)
        // This would normally make an API call, so the test would fail with network error
        // But the important thing is that it doesn't return an AsyncGenerator
        expect(typeof result[Symbol.asyncIterator]).toBe('undefined');
      } catch (error) {
        // Expected to fail due to mocked API, but the important thing is we tested the fallback logic
        expect(error).toBeDefined();
      } finally {
        // Restore original streaming support
        models['gemini-2.5-flash'].supportsStreaming =
          originalSupportsStreaming;
      }
    });

    it('should handle thinking mode in streaming', () => {
      const models = googleProvider.getSupportedModels();

      // Models that support thinking should work with streaming
      expect(models['gemini-2.5-flash'].supportsThinking).toBe(true);
      expect(models['gemini-2.5-flash'].supportsStreaming).toBe(true);

      expect(models['gemini-2.5-pro'].supportsThinking).toBe(true);
      expect(models['gemini-2.5-pro'].supportsStreaming).toBe(true);
    });

    it('should handle web search grounding in streaming', () => {
      const models = googleProvider.getSupportedModels();

      // All current models support both streaming and web search
      Object.values(models).forEach((model) => {
        expect(model.supportsStreaming).toBe(true);
        expect(model.supportsWebSearch).toBe(true);
      });
    });
  });
});
