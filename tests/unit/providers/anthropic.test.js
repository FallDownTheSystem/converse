/**
 * Anthropic Provider Tests
 *
 * Tests the Anthropic provider implementation with mocked SDK.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorCodes, StopReasons } from '../../../src/providers/interface.js';

// Create mock before any imports
const mockCreate = vi.fn();
const mockStream = vi.fn();

// Mock the Anthropic SDK
vi.mock('@anthropic-ai/sdk', () => {
  const MockAnthropic = function (config) {
    this.apiKey = config.apiKey;
    const messagesObj = {
      create: vi.fn((options) => {
        // Route to appropriate mock based on stream parameter
        if (options.stream) {
          return mockStream(options);
        }
        return mockCreate(options);
      }),
      stream: mockStream,
    };
    this.messages = messagesObj;
    // Also provide beta.messages for beta features
    this.beta = {
      messages: messagesObj,
    };
  };

  return {
    default: MockAnthropic,
    Anthropic: MockAnthropic,
  };
});

// Import provider AFTER setting up the mock
import { anthropicProvider } from '../../../src/providers/anthropic.js';

describe('Anthropic Provider', () => {
  let mockConfig;

  beforeEach(() => {
    vi.clearAllMocks();
    mockCreate.mockClear();
    mockStream.mockClear();

    mockConfig = {
      apiKeys: {
        anthropic: 'sk-ant-test-key-1234567890abcdefghijklmnopqrstuvwxyz',
      },
    };
  });

  describe('Configuration', () => {
    it('should validate configuration with valid API key', () => {
      expect(anthropicProvider.validateConfig(mockConfig)).toBe(true);
    });

    it('should reject configuration without API key', () => {
      expect(anthropicProvider.validateConfig({})).toBe(false);
      expect(anthropicProvider.validateConfig({ apiKeys: {} })).toBe(false);
    });

    it('should reject configuration with invalid API key format', () => {
      const invalidConfigs = [
        { apiKeys: { anthropic: '' } },
        { apiKeys: { anthropic: 'invalid-key' } },
        { apiKeys: { anthropic: 'sk-ant-short' } },
        { apiKeys: { anthropic: 123 } },
      ];

      invalidConfigs.forEach((config) => {
        expect(anthropicProvider.validateConfig(config)).toBe(false);
      });
    });

    it('should check availability same as config validation', () => {
      expect(anthropicProvider.isAvailable(mockConfig)).toBe(true);
      expect(anthropicProvider.isAvailable({})).toBe(false);
    });
  });

  describe('Model Management', () => {
    it('should return supported models', () => {
      const models = anthropicProvider.getSupportedModels();

      expect(models).toBeDefined();
      expect(Object.keys(models).length).toBeGreaterThan(0);

      // Check for some expected models
      expect(models['claude-opus-5-6']).toBeDefined();
      expect(models['claude-opus-5-5']).toBeDefined();
      expect(models['claude-fable-5']).toBeDefined();
      expect(models['claude-opus-5']).toBeDefined();
      expect(models['claude-sonnet-5-6']).toBeDefined();
      expect(models['claude-sonnet-5-5']).toBeDefined();
      expect(models['claude-sonnet-4-6']).toBeDefined();
      expect(models['claude-sonnet-4-5-20250929']).toBeDefined();
      expect(models['claude-haiku-5-5']).toBeDefined();
      expect(models['claude-haiku-4-5-20251001']).toBeDefined();
      expect(models['claude-opus-4-5-20251101']).toBeDefined();
    });

    it('should get Claude Fable 5 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-fable-5');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-fable-5');
      expect(config.friendlyName).toBe('Claude Fable 5');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.supportsEffort).toBe(true);
      expect(config.effortGA).toBe(true);
    });

    it('should resolve Claude Fable 5 by various aliases', () => {
      const aliases = ['fable-5', 'fable5', 'claude-5-fable'];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-fable-5');
      });
    });

    it('should get Claude Fable 5.2 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-fable-5-2');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-fable-5-2');
      expect(config.friendlyName).toBe('Claude Fable 5.2');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.supportsEffort).toBe(true);
      expect(config.effortGA).toBe(true);
      expect(config.effortTiers).toEqual(['low', 'medium', 'high', 'xhigh', 'max']);
    });

    it('should point the bare fable aliases at Claude Fable 5.2', () => {
      const aliases = ['fable', 'claude-fable', 'fable-5.2', 'fable-5-2', 'claude-fable-5.2'];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-fable-5-2');
      });
    });

    it('should get Claude Opus 5.6 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-opus-5-6');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-opus-5-6');
      expect(config.friendlyName).toBe('Claude Opus 5.6');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.supportsEffort).toBe(true);
      expect(config.effortGA).toBe(true);
      expect(config.effortTiers).toEqual(['low', 'medium', 'high', 'xhigh', 'max']);
    });

    it('should get Claude Opus 5.5 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-opus-5-5');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-opus-5-5');
      expect(config.friendlyName).toBe('Claude Opus 5.5');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.supportsEffort).toBe(true);
      expect(config.effortGA).toBe(true);
      expect(config.effortTiers).toEqual(['low', 'medium', 'high', 'xhigh', 'max']);
    });

    it('should resolve bare opus aliases to Claude Opus 5.6', () => {
      const aliases = [
        'opus',
        'claude-opus',
        'opus-5.6',
        'opus-5-6',
        'opus5.6',
        'claude-opus-5.6',
        'claude-opus-5-6',
      ];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-opus-5-6');
      });
    });

    it('should resolve Claude Opus 5.5 by its versioned aliases', () => {
      const aliases = [
        'opus-5.5',
        'opus-5-5',
        'opus5.5',
        'claude-opus-5.5',
        'claude-opus-5-5',
      ];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-opus-5-5');
      });
    });

    it('should resolve Claude Opus 5 by its versioned aliases', () => {
      const aliases = ['opus-5', 'opus5', 'claude-opus-5', 'claude-opus-5.0'];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-opus-5');
      });
    });

    it('should get model config by exact name', () => {
      const config = anthropicProvider.getModelConfig('claude-sonnet-4-6');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-sonnet-4-6');
      expect(config.contextWindow).toBe(200000);
      expect(config.maxOutputTokens).toBe(64000);
      expect(config.supportsImages).toBe(true);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.supportsCompaction).toBe(true);
    });

    it('should get Claude Haiku 4.5 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig(
        'claude-haiku-4-5-20251001',
      );

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-haiku-4-5-20251001');
      expect(config.friendlyName).toBe('Claude Haiku 4.5');
      expect(config.contextWindow).toBe(200000);
      expect(config.maxOutputTokens).toBe(64000);
      expect(config.supportsImages).toBe(true);
      expect(config.supportsStreaming).toBe(true);
      expect(config.supportsThinking).toBe(true);
      expect(config.minThinkingTokens).toBe(1024);
      expect(config.maxThinkingTokens).toBe(64000);
    });

    it('should get Claude Sonnet 5.6 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-sonnet-5-6');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-sonnet-5-6');
      expect(config.friendlyName).toBe('Claude Sonnet 5.6');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.effortGA).toBe(true);
      expect(config.effortTiers).toEqual(['low', 'medium', 'high', 'xhigh', 'max']);
    });

    it('should get Claude Sonnet 5.5 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-sonnet-5-5');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-sonnet-5-5');
      expect(config.friendlyName).toBe('Claude Sonnet 5.5');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.effortGA).toBe(true);
      expect(config.effortTiers).toEqual(['low', 'medium', 'high', 'xhigh', 'max']);
    });

    it('should resolve bare sonnet aliases to Claude Sonnet 5.6', () => {
      const aliases = [
        'sonnet',
        'claude-sonnet',
        'sonnet-5.6',
        'sonnet-5-6',
        'claude-sonnet-5.6',
      ];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-sonnet-5-6');
      });
    });

    it('should resolve Claude Sonnet 5.5 by its versioned aliases', () => {
      const aliases = [
        'sonnet-5.5',
        'sonnet-5-5',
        'claude-sonnet-5.5',
      ];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-sonnet-5-5');
      });
    });

    it('should get Claude Haiku 5.5 config with correct specifications', () => {
      const config = anthropicProvider.getModelConfig('claude-haiku-5-5');

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-haiku-5-5');
      expect(config.friendlyName).toBe('Claude Haiku 5.5');
      expect(config.contextWindow).toBe(1000000);
      expect(config.maxOutputTokens).toBe(128000);
      expect(config.supportsAdaptiveThinking).toBe(true);
      expect(config.effortGA).toBe(true);
      expect(config.effortTiers).toEqual(['low', 'medium', 'high', 'xhigh', 'max']);
      expect(config.supports1MContext).toBeUndefined();
      expect(config.supportsDefaultFallback).toBeUndefined();
    });

    it('should resolve bare haiku aliases to Claude Haiku 5.5', () => {
      const aliases = [
        'haiku',
        'claude-haiku',
        'haiku-5.5',
        'haiku-5-5',
        'haiku5.5',
        'claude-haiku-5.5',
        'claude-haiku-5-5',
      ];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-haiku-5-5');
      });
    });

    it('should send adaptive thinking and effort without a budget for Claude Haiku 5.5', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'Test' }],
        stop_reason: 'end_turn',
        usage: {},
      });

      await anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
        config: mockConfig,
        model: 'haiku',
        reasoning_effort: 'minimal',
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.model).toBe('claude-haiku-5-5');
      expect(callArgs.thinking).toEqual({ type: 'adaptive' });
      expect(callArgs.output_config).toEqual({ effort: 'low' });
      expect(callArgs.max_tokens).toBe(128000);
      expect(callArgs.temperature).toBeUndefined();
      expect(callArgs.betas).not.toContain('context-1m-2025-08-07');
      expect(callArgs.betas).not.toContain('effort-2025-11-24');
    });

    it('should resolve Claude Haiku 4.5 by its versioned aliases', () => {
      const aliases = [
        'haiku-4.5',
        'haiku-4-5',
        'claude-haiku-4.5',
        'claude-haiku-4-5',
        'haiku4.5',
        'claude-haiku-4',
      ];

      aliases.forEach((alias) => {
        const config = anthropicProvider.getModelConfig(alias);
        expect(config).toBeDefined();
        expect(config.modelName).toBe('claude-haiku-4-5-20251001');
      });
    });

    it('should handle case-insensitive model names', () => {
      const config = anthropicProvider.getModelConfig(
        'CLAUDE-SONNET-4-5-20250929',
      );

      expect(config).toBeDefined();
      expect(config.modelName).toBe('claude-sonnet-4-5-20250929');
    });

    it('should return null for unknown model', () => {
      const config = anthropicProvider.getModelConfig('unknown-model');
      expect(config).toBeNull();
    });
  });

  describe('Message Invocation', () => {
    let mockResponse;

    beforeEach(() => {
      mockResponse = {
        content: [{ type: 'text', text: 'Test response' }],
        stop_reason: 'end_turn',
        usage: {
          input_tokens: 10,
          output_tokens: 20,
        },
        model: 'claude-sonnet-4-6',
      };

      mockCreate.mockResolvedValue(mockResponse);
    });

    it('should invoke with basic messages', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      const result = await anthropicProvider.invoke(messages, {
        config: mockConfig,
        model: 'claude-sonnet-4-6',
      });

      expect(mockCreate).toHaveBeenCalled();
      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.messages).toEqual(messages);
      expect(callArgs.model).toBe('claude-sonnet-4-6');
      expect(callArgs.max_tokens).toBe(64000); // Default for this model

      expect(result).toMatchObject({
        content: 'Test response',
        stop_reason: StopReasons.STOP,
        metadata: {
          model: 'claude-sonnet-4-6',
          usage: {
            input_tokens: 10,
            output_tokens: 20,
            total_tokens: 30,
          },
          provider: 'anthropic',
        },
      });
    });

    it('should handle system messages', async () => {
      const messages = [
        { role: 'system', content: 'You are a helpful assistant' },
        { role: 'user', content: 'Hello' },
      ];

      await anthropicProvider.invoke(messages, {
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.system).toEqual([
        {
          type: 'text',
          text: 'You are a helpful assistant',
          cache_control: {
            type: 'ephemeral',
            ttl: '1h',
          },
        },
      ]);
      expect(callArgs.messages).toEqual([{ role: 'user', content: 'Hello' }]);
    });

    it('should concatenate multiple system messages', async () => {
      const messages = [
        { role: 'system', content: 'First system message' },
        { role: 'system', content: 'Second system message' },
        { role: 'user', content: 'Hello' },
      ];

      await anthropicProvider.invoke(messages, {
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.system).toEqual([
        {
          type: 'text',
          text: 'First system message\n\nSecond system message',
          cache_control: {
            type: 'ephemeral',
            ttl: '1h',
          },
        },
      ]);
    });

    it('should handle image content', async () => {
      const messages = [
        {
          role: 'user',
          content: [
            { type: 'text', text: 'What is this?' },
            {
              type: 'image',
              source: {
                media_type: 'image/jpeg',
                data: 'base64data',
              },
            },
          ],
        },
      ];

      await anthropicProvider.invoke(messages, {
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.messages[0].content).toEqual([
        { type: 'text', text: 'What is this?' },
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/jpeg',
            data: 'base64data',
          },
        },
      ]);
    });

    it('should handle custom parameters', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      await anthropicProvider.invoke(messages, {
        model: 'claude-haiku-4-5-20251001',
        maxTokens: 2000,
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.model).toBe('claude-haiku-4-5-20251001');
      expect(callArgs.temperature).toBeUndefined();
      expect(callArgs.max_tokens).toBe(2000);
    });

    it('should handle thinking models with reasoning_effort', async () => {
      const messages = [{ role: 'user', content: 'Complex problem' }];

      // Test different reasoning efforts
      // Note: thinking budget must be < max_tokens (32000 for opus-4)
      const efforts = ['minimal', 'low', 'medium', 'high'];
      const expectedBudgets = {
        minimal: 1600, // 5% of 32000, min 1024
        low: 4800, // 15% of 32000
        medium: 10560, // 33% of 32000
        high: 21440, // 67% of 32000
      };

      for (const effort of efforts) {
        mockCreate.mockClear();

        await anthropicProvider.invoke(messages, {
          model: 'claude-opus-4-1-20250805',
          reasoning_effort: effort,
          config: mockConfig,
        });

        const callArgs = mockCreate.mock.calls[0][0];
        expect(callArgs.thinking).toEqual({
          type: 'enabled',
          budget_tokens: expectedBudgets[effort],
        });
        // Verify max_tokens is set correctly for Claude 4 models
        expect(callArgs.max_tokens).toBe(32000);
      }

      // Test 'max' effort - should not enable thinking since budget (32000) is not < max_tokens (32000)
      mockCreate.mockClear();
      await anthropicProvider.invoke(messages, {
        model: 'claude-opus-4-1-20250805',
        reasoning_effort: 'max',
        config: mockConfig,
      });

      const maxEffortCallArgs = mockCreate.mock.calls[0][0];
      expect(maxEffortCallArgs.thinking).toBeUndefined();
      expect(maxEffortCallArgs.max_tokens).toBe(32000);
    });

    it('should use adaptive thinking and omit temperature for Fable 5', async () => {
      const messages = [{ role: 'user', content: 'Test fable-5' }];

      await anthropicProvider.invoke(messages, {
        model: 'claude-fable-5',
        reasoning_effort: 'medium',
        temperature: 0.5,
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.model).toBe('claude-fable-5');
      expect(callArgs.max_tokens).toBe(128000);
      expect(callArgs.thinking).toEqual({
        type: 'adaptive',
      });
      expect(callArgs.output_config).toEqual({
        effort: 'medium',
      });
      // Fable 5 removed sampling parameters - sending temperature returns 400
      expect(callArgs.temperature).toBeUndefined();
      // 1M context is the default on Fable 5 - no beta header required
      expect(callArgs.betas).not.toContain('context-1m-2025-08-07');
    });

    it.each([
      ['opus', 'claude-opus-5-6'],
      ['sonnet', 'claude-sonnet-5-6'],
    ])('should use always-on adaptive thinking and GA effort for %s (%s)', async (alias, model) => {
      await anthropicProvider.invoke([{ role: 'user', content: 'Test' }], {
        model: alias,
        reasoning_effort: 'xhigh',
        temperature: 0.5,
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.model).toBe(model);
      expect(callArgs.max_tokens).toBe(128000);
      expect(callArgs.thinking).toEqual({ type: 'adaptive' });
      expect(callArgs.output_config).toEqual({ effort: 'xhigh' });
      expect(callArgs.temperature).toBeUndefined();
      expect(callArgs.betas).not.toContain('context-1m-2025-08-07');
      expect(callArgs.betas).not.toContain('effort-2025-11-24');
      expect(callArgs.betas).toContain('compact-2026-01-12');
    });

    it('should use always-on adaptive thinking and GA effort for Opus 5.5', async () => {
      await anthropicProvider.invoke([{ role: 'user', content: 'Test opus-5.5' }], {
        model: 'opus-5.5',
        reasoning_effort: 'xhigh',
        temperature: 0.5,
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.model).toBe('claude-opus-5-5');
      expect(callArgs.max_tokens).toBe(128000);
      expect(callArgs.thinking).toEqual({ type: 'adaptive' });
      expect(callArgs.output_config).toEqual({ effort: 'xhigh' });
      expect(callArgs.temperature).toBeUndefined();
      expect(callArgs.betas).not.toContain('context-1m-2025-08-07');
      expect(callArgs.betas).not.toContain('effort-2025-11-24');
      // Opus 5.5 is not on Anthropic's compaction compatibility list
      expect(callArgs.betas).not.toContain('compact-2026-01-12');
    });

    it('should default to Opus 5.6 when no model is given', async () => {
      await anthropicProvider.invoke([{ role: 'user', content: 'Hi' }], {
        config: mockConfig,
      });

      expect(mockCreate.mock.calls[0][0].model).toBe('claude-opus-5-6');
    });

    it('should use adaptive thinking for Sonnet 4.6', async () => {
      const messages = [{ role: 'user', content: 'Test sonnet-4.6' }];

      await anthropicProvider.invoke(messages, {
        model: 'claude-sonnet-4-6',
        reasoning_effort: 'medium',
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.model).toBe('claude-sonnet-4-6');
      expect(callArgs.max_tokens).toBe(64000);
      expect(callArgs.thinking).toEqual({
        type: 'adaptive',
      });
      expect(callArgs.output_config).toEqual({
        effort: 'medium',
      });
    });

    it.each([
      ['none', 'low'],
      ['minimal', 'low'],
      ['low', 'low'],
      ['medium', 'medium'],
      ['high', 'high'],
      ['xhigh', 'xhigh'],
      ['max', 'max'],
    ])(
      'passes reasoning_effort %s to the effort parameter as %s',
      async (level, expected) => {
        await anthropicProvider.invoke([{ role: 'user', content: 'Hi' }], {
          model: 'claude-fable-5',
          reasoning_effort: level,
          config: mockConfig,
        });

        expect(mockCreate.mock.calls[0][0].output_config).toEqual({
          effort: expected,
        });
      },
    );

    it.each([
      // Opus 4.6 and Sonnet 4.6 accept max but not xhigh
      ['claude-opus-4-6', 'xhigh', 'max'],
      ['claude-sonnet-4-6', 'xhigh', 'max'],
      ['claude-sonnet-4-6', 'max', 'max'],
      // Opus 4.5 tops out at high
      ['claude-opus-4-5-20251101', 'xhigh', 'high'],
      ['claude-opus-4-5-20251101', 'max', 'high'],
    ])(
      'clamps effort onto the tiers %s accepts (%s -> %s)',
      async (model, level, expected) => {
        await anthropicProvider.invoke([{ role: 'user', content: 'Hi' }], {
          model,
          reasoning_effort: level,
          config: mockConfig,
        });

        expect(mockCreate.mock.calls[0][0].output_config).toEqual({
          effort: expected,
        });
      },
    );

    it('should add budget-based thinking for legacy Sonnet 4.5', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      await anthropicProvider.invoke(messages, {
        model: 'claude-sonnet-4-5-20250929',
        reasoning_effort: 'high',
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      // Sonnet 4.5 supports thinking with 67% of 64000 = 42880 tokens
      expect(callArgs.thinking).toEqual({
        type: 'enabled',
        budget_tokens: 42880,
      });
    });

    it('should cap max tokens to model limit', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      await anthropicProvider.invoke(messages, {
        model: 'claude-haiku-4-5-20251001',
        maxTokens: 100000,
        config: mockConfig,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      expect(callArgs.max_tokens).toBe(64000); // Model's max
    });

    it('should handle string response content', async () => {
      mockCreate.mockResolvedValue({
        content: 'String response',
        stop_reason: 'end_turn',
        usage: { input_tokens: 5, output_tokens: 10 },
      });

      const result = await anthropicProvider.invoke(
        [{ role: 'user', content: 'Hello' }],
        { config: mockConfig },
      );

      expect(result.content).toBe('String response');
    });
  });

  describe('Stop Reason Mapping', () => {
    const testCases = [
      ['end_turn', StopReasons.STOP],
      ['max_tokens', StopReasons.LENGTH],
      ['stop_sequence', StopReasons.STOP],
      ['tool_use', StopReasons.TOOL_USE],
    ];

    testCases.forEach(([anthropicReason, expectedReason]) => {
      it(`should map stop_reason "${anthropicReason}" to "${expectedReason}"`, async () => {
        mockCreate.mockResolvedValue({
          content: [{ type: 'text', text: 'Test' }],
          stop_reason: anthropicReason,
          usage: {},
        });

        const result = await anthropicProvider.invoke(
          [{ role: 'user', content: 'Hello' }],
          { config: mockConfig },
        );

        expect(result.stop_reason).toBe(expectedReason);
      });
    });

    it('should map unknown stop reason to OTHER', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'Test' }],
        stop_reason: 'unknown_reason',
        usage: {},
      });

      const result = await anthropicProvider.invoke(
        [{ role: 'user', content: 'Hello' }],
        { config: mockConfig },
      );

      expect(result.stop_reason).toBe(StopReasons.OTHER);
    });

    it.each([
      ['claude-sonnet-5-6', true],
      ['claude-opus-5-6', true],
      ['claude-sonnet-5-5', true],
      ['claude-opus-5-5', true],
      ['claude-opus-5', true],
      ['claude-fable-5', false],
      ['claude-haiku-5-5', false],
      ['claude-sonnet-4-6', false],
    ])('should request the default refusal fallback on %s: %s', async (model, expected) => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'Test' }],
        stop_reason: 'end_turn',
        usage: {},
      });

      await anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
        config: mockConfig,
        model,
      });

      const callArgs = mockCreate.mock.calls[0][0];
      if (expected) {
        expect(callArgs.fallbacks).toBe('default');
        expect(callArgs.betas).toContain('server-side-fallback-2026-07-01');
      } else {
        expect(callArgs).not.toHaveProperty('fallbacks');
        expect(callArgs.betas).not.toContain('server-side-fallback-2026-07-01');
      }
    });

    it('should reject a refusal with its category instead of returning partial text', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'Partial answer' }],
        stop_reason: 'refusal',
        stop_details: {
          type: 'refusal',
          category: 'general_harms',
          explanation: 'Declined under the usage policy',
        },
        usage: {},
      });

      const error = await anthropicProvider
        .invoke([{ role: 'user', content: 'Hello' }], { config: mockConfig })
        .catch((e) => e);

      expect(error.code).toBe('REFUSED');
      expect(error.message).toBe(
        'Anthropic declined the request (category: general_harms): Declined under the usage policy',
      );
    });

    it('should report a refusal with no content as a refusal, not a missing response', async () => {
      mockCreate.mockResolvedValue({
        content: [],
        stop_reason: 'refusal',
        stop_details: null,
        usage: {},
      });

      const error = await anthropicProvider
        .invoke([{ role: 'user', content: 'Hello' }], { config: mockConfig })
        .catch((e) => e);

      expect(error.code).toBe('REFUSED');
      expect(error.message).toBe('Anthropic declined the request');
    });
  });

  describe('Error Handling', () => {
    it('should handle missing API key', async () => {
      await expect(
        anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: {},
        }),
      ).rejects.toThrow('Anthropic API key not configured');
    });

    it('should handle invalid API key format', async () => {
      await expect(
        anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: { apiKeys: { anthropic: 'invalid-key' } },
        }),
      ).rejects.toThrow('Invalid Anthropic API key format');
    });

    it('should validate message format', async () => {
      await expect(
        anthropicProvider.invoke('not an array', {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_MESSAGES,
        message: 'Messages must be an array',
      });
    });

    it('should validate individual messages', async () => {
      await expect(
        anthropicProvider.invoke([null], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_MESSAGE,
        message: expect.stringContaining(
          'Message at index 0 must be an object',
        ),
      });
    });

    it('should validate message roles', async () => {
      await expect(
        anthropicProvider.invoke([{ role: 'invalid', content: 'test' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_ROLE,
        message: expect.stringContaining('Invalid role "invalid"'),
      });
    });

    it('should validate message content', async () => {
      await expect(
        anthropicProvider.invoke([{ role: 'user' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.MISSING_CONTENT,
        message: expect.stringContaining('Message content is required'),
      });
    });

    it('should validate first message is from user', async () => {
      await expect(
        anthropicProvider.invoke([{ role: 'assistant', content: 'Hello' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_MESSAGE,
        message: 'First message must be from user role',
      });
    });

    it('should validate message alternation', async () => {
      const messages = [
        { role: 'user', content: 'Hello' },
        { role: 'user', content: 'Hello again' },
      ];

      await expect(
        anthropicProvider.invoke(messages, { config: mockConfig }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_MESSAGE,
        message: expect.stringContaining(
          'Messages must alternate between user and assistant',
        ),
      });
    });

    it('should handle no response content', async () => {
      mockCreate.mockResolvedValue({
        content: [],
        stop_reason: 'end_turn',
        usage: {},
      });

      await expect(
        anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.NO_RESPONSE_CONTENT,
        message: 'No content in response from Anthropic',
      });
    });

    it('should handle API errors', async () => {
      const errorCases = [
        {
          status: 401,
          expectedCode: ErrorCodes.INVALID_API_KEY,
          expectedMessage: 'Invalid Anthropic API key',
        },
        {
          status: 429,
          expectedCode: ErrorCodes.RATE_LIMIT_EXCEEDED,
          expectedMessage: 'rate limit exceeded',
        },
        {
          status: 403,
          expectedCode: ErrorCodes.QUOTA_EXCEEDED,
          expectedMessage: 'quota exceeded',
        },
      ];

      for (const { status, expectedCode, expectedMessage } of errorCases) {
        mockCreate.mockRejectedValueOnce({ status });

        await expect(
          anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
            config: mockConfig,
          }),
        ).rejects.toMatchObject({
          code: expectedCode,
          message: expect.stringContaining(expectedMessage),
        });
      }
    });

    it('should handle invalid request errors', async () => {
      mockCreate.mockRejectedValue({
        error: {
          type: 'invalid_request_error',
          message: 'Invalid parameter',
        },
      });

      await expect(
        anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.INVALID_REQUEST,
        message: expect.stringContaining('Invalid request: Invalid parameter'),
      });
    });

    it('should handle model not found errors', async () => {
      mockCreate.mockRejectedValue({
        error: {
          type: 'not_found_error',
          message: 'Model not found',
        },
      });

      await expect(
        anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
          model: 'claude-sonnet-4-6',
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.MODEL_NOT_FOUND,
        message: expect.stringContaining(
          'Model claude-sonnet-4-6 not found',
        ),
      });
    });

    it('should handle context length errors', async () => {
      mockCreate.mockRejectedValue({
        message: 'Your request exceeds the model context length limit',
      });

      await expect(
        anthropicProvider.invoke([{ role: 'user', content: 'Hello' }], {
          config: mockConfig,
        }),
      ).rejects.toMatchObject({
        code: ErrorCodes.CONTEXT_LENGTH_EXCEEDED,
        message: expect.stringContaining('Context length exceeded for model'),
      });
    });
  });

  describe('Streaming Functionality', () => {
    beforeEach(() => {
      vi.clearAllMocks();
      mockCreate.mockClear();
      mockStream.mockClear();
    });

    it('should return AsyncGenerator when stream=true', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      // Create a simple async generator for the mock
      async function* mockStreamGenerator() {
        yield {
          type: 'message_start',
          message: { usage: { input_tokens: 10, output_tokens: 1 } },
        };
        yield {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'Hello' },
        };
        yield {
          type: 'message_stop',
        };
      }

      mockStream.mockResolvedValue(mockStreamGenerator());

      const result = await anthropicProvider.invoke(messages, {
        stream: true,
        config: mockConfig,
      });

      expect(result).toBeInstanceOf(Object);
      expect(result[Symbol.asyncIterator]).toBeInstanceOf(Function);
    });

    it('should handle streaming events correctly', async () => {
      const messages = [{ role: 'user', content: 'Test streaming' }];

      // Mock the streaming response
      const mockStreamEvents = [
        {
          type: 'message_start',
          message: {
            usage: { input_tokens: 10, output_tokens: 1 },
          },
        },
        {
          type: 'content_block_start',
          content_block: { type: 'text' },
        },
        {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'Hello' },
        },
        {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: ' world' },
        },
        {
          type: 'content_block_stop',
          index: 0,
        },
        {
          type: 'message_delta',
          delta: { stop_reason: 'end_turn' },
          usage: { input_tokens: 10, output_tokens: 15, total_tokens: 25 },
        },
        {
          type: 'message_stop',
        },
      ];

      // Create async generator for mock stream
      async function* mockStreamGenerator() {
        for (const event of mockStreamEvents) {
          yield event;
        }
      }

      mockStream.mockResolvedValue(mockStreamGenerator());

      const streamResult = await anthropicProvider.invoke(messages, {
        stream: true,
        model: 'claude-sonnet-4-6', // Specify model to match expectations
        config: mockConfig,
      });

      const events = [];
      for await (const event of streamResult) {
        events.push(event);
      }

      // Verify the streaming payload was configured correctly
      const callArgs = mockStream.mock.calls[0][0];
      expect(callArgs.stream).toBe(true);

      // Verify we get the expected events
      expect(events).toHaveLength(5);

      // Check start event
      expect(events[0]).toMatchObject({
        type: 'start',
        model: 'claude-sonnet-4-6',
        provider: 'anthropic',
        thinking_mode: true, // Sonnet 4.6 supports thinking
      });

      // Check delta events
      expect(events[1]).toMatchObject({
        type: 'delta',
        content: 'Hello',
      });

      expect(events[2]).toMatchObject({
        type: 'delta',
        content: ' world',
      });

      // Check usage event
      expect(events[3]).toMatchObject({
        type: 'usage',
        usage: {
          input_tokens: 10,
          output_tokens: 15,
          total_tokens: 25,
          thinking_tokens: 0,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      });

      // Check end event
      expect(events[4]).toMatchObject({
        type: 'end',
        content: 'Hello world',
        stop_reason: 'stop',
        metadata: {
          model: 'claude-sonnet-4-6',
          provider: 'anthropic',
          reasoning_effort: 'medium', // Default reasoning effort
        },
      });
    });

    it('should handle thinking deltas in streaming', async () => {
      const messages = [{ role: 'user', content: 'Complex problem' }];

      const mockStreamEvents = [
        {
          type: 'message_start',
          message: { usage: { input_tokens: 10, output_tokens: 1 } },
        },
        {
          type: 'content_block_start',
          content_block: { type: 'thinking' },
        },
        {
          type: 'content_block_delta',
          delta: { type: 'thinking_delta', thinking: 'Let me think...' },
        },
        {
          type: 'content_block_delta',
          delta: { type: 'thinking_delta', thinking: ' about this problem.' },
        },
        {
          type: 'content_block_stop',
          index: 0,
        },
        {
          type: 'content_block_start',
          content_block: { type: 'text' },
        },
        {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'The answer is 42.' },
        },
        {
          type: 'message_delta',
          delta: { stop_reason: 'end_turn' },
          usage: {
            input_tokens: 10,
            output_tokens: 20,
            thinking_input_tokens: 50,
          },
        },
        {
          type: 'message_stop',
        },
      ];

      async function* mockStreamGenerator() {
        for (const event of mockStreamEvents) {
          yield event;
        }
      }

      mockStream.mockResolvedValue(mockStreamGenerator());

      const streamResult = await anthropicProvider.invoke(messages, {
        stream: true,
        model: 'claude-opus-4-1-20250805',
        reasoning_effort: 'medium',
        config: mockConfig,
      });

      const events = [];
      for await (const event of streamResult) {
        events.push(event);
      }

      // Should have start, text delta, usage, and end events (thinking deltas are logged, not yielded)
      expect(events).toHaveLength(4);

      // Check start event has thinking mode enabled
      expect(events[0]).toMatchObject({
        type: 'start',
        thinking_mode: true,
      });

      // Check text delta
      expect(events[1]).toMatchObject({
        type: 'delta',
        content: 'The answer is 42.',
      });

      // Check usage includes thinking tokens
      expect(events[2]).toMatchObject({
        type: 'usage',
        usage: {
          thinking_tokens: 50,
        },
      });

      // Check end event includes thinking content in metadata
      expect(events[3]).toMatchObject({
        type: 'end',
        metadata: {
          reasoning_effort: 'medium',
          thinking_content: 'Let me think... about this problem.',
        },
      });
    });

    it('should fall back to non-streaming for unsupported models', async () => {
      // Temporarily modify the model config to disable streaming
      const originalModels = anthropicProvider.getSupportedModels();
      const originalModel = originalModels['claude-haiku-4-5-20251001'];

      // Patch the provider's internal SUPPORTED_MODELS by modifying the prototype
      const modifiedModel = { ...originalModel, supportsStreaming: false };

      // Use Object.defineProperty to temporarily replace the model
      const originalDescriptor = Object.getOwnPropertyDescriptor(
        originalModels,
        'claude-haiku-4-5-20251001',
      );
      Object.defineProperty(originalModels, 'claude-haiku-4-5-20251001', {
        value: modifiedModel,
        writable: true,
        enumerable: true,
        configurable: true,
      });

      try {
        mockCreate.mockResolvedValue({
          content: [{ type: 'text', text: 'Non-streaming response' }],
          stop_reason: 'end_turn',
          usage: { input_tokens: 5, output_tokens: 10 },
        });

        const result = await anthropicProvider.invoke(
          [{ role: 'user', content: 'Hello' }],
          {
            stream: true,
            model: 'claude-haiku-4-5-20251001',
            config: mockConfig,
          },
        );

        // Should return regular response object, not AsyncGenerator
        expect(result).toHaveProperty('content');
        expect(result).toHaveProperty('stop_reason');
        expect(result).toHaveProperty('metadata');

        // Should have called create with stream: false
        const callArgs = mockCreate.mock.calls[0][0];
        expect(callArgs.stream).toBe(false);
      } finally {
        // Restore original model config
        if (originalDescriptor) {
          Object.defineProperty(
            originalModels,
            'claude-haiku-4-5-20251001',
            originalDescriptor,
          );
        }
      }
    });

    it('should end a refused stream with a refusal error instead of an end event', async () => {
      async function* mockRefusalStream() {
        yield {
          type: 'message_start',
          message: { usage: { input_tokens: 10, output_tokens: 1 } },
        };
        yield {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'Partial' },
        };
        yield {
          type: 'message_delta',
          delta: {
            stop_reason: 'refusal',
            stop_details: { type: 'refusal', category: 'cyber', explanation: null },
          },
          usage: { input_tokens: 10, output_tokens: 5 },
        };
        yield { type: 'message_stop' };
      }

      mockStream.mockResolvedValue(mockRefusalStream());

      const streamResult = await anthropicProvider.invoke(
        [{ role: 'user', content: 'Hello' }],
        { stream: true, config: mockConfig },
      );

      const events = [];
      const error = await (async () => {
        for await (const event of streamResult) {
          events.push(event);
        }
      })().catch((e) => e);

      expect(error.code).toBe('REFUSED');
      expect(error.message).toBe('Anthropic declined the request (category: cyber)');
      expect(events.map((e) => e.type)).toEqual(['start', 'delta', 'error']);
    });

    it('should handle streaming errors gracefully', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      async function* mockErrorStreamGenerator() {
        yield {
          type: 'message_start',
          message: { usage: { input_tokens: 10, output_tokens: 1 } },
        };
        throw new Error('Network error');
      }

      mockStream.mockResolvedValue(mockErrorStreamGenerator());

      const streamResult = await anthropicProvider.invoke(messages, {
        stream: true,
        config: mockConfig,
      });

      const events = [];
      try {
        for await (const event of streamResult) {
          events.push(event);
        }
      } catch (error) {
        // Should get an error after start event
        expect(events).toHaveLength(2); // start event and error event
        expect(events[0].type).toBe('start');
        expect(events[1].type).toBe('error');
        expect(events[1].error.message).toContain('Network error');
        expect(error.message).toContain('Network error');
      }
    });

    it('should handle event processing errors', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      async function* mockStreamGenerator() {
        yield {
          type: 'message_start',
          message: { usage: { input_tokens: 10, output_tokens: 1 } },
        };
        // Throw an error during stream processing to simulate network/processing error
        throw new Error('Simulated stream processing error');
      }

      mockStream.mockResolvedValue(mockStreamGenerator());

      const streamResult = await anthropicProvider.invoke(messages, {
        stream: true,
        config: mockConfig,
      });

      const events = [];
      for await (const event of streamResult) {
        events.push(event);
        if (event.type === 'error') break;
      }

      // Should get start event and error event
      expect(events).toHaveLength(2);
      expect(events[0].type).toBe('start');
      expect(events[1].type).toBe('error');
      expect(events[1].error.code).toBe('STREAMING_ERROR');
      expect(events[1].error.recoverable).toBe(false);
    });

    it('should handle ping events by ignoring them', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];

      const mockStreamEvents = [
        {
          type: 'message_start',
          message: { usage: { input_tokens: 10, output_tokens: 1 } },
        },
        {
          type: 'ping', // Should be ignored
        },
        {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'Hello' },
        },
        {
          type: 'message_delta',
          delta: { stop_reason: 'end_turn' },
          usage: { input_tokens: 10, output_tokens: 5 },
        },
        {
          type: 'ping', // Should be ignored
        },
        {
          type: 'message_stop',
        },
      ];

      async function* mockStreamGenerator() {
        for (const event of mockStreamEvents) {
          yield event;
        }
      }

      mockStream.mockResolvedValue(mockStreamGenerator());

      const streamResult = await anthropicProvider.invoke(messages, {
        stream: true,
        config: mockConfig,
      });

      const events = [];
      for await (const event of streamResult) {
        events.push(event);
      }

      // Should get start, delta, usage, end (ping events ignored)
      expect(events).toHaveLength(4);
      expect(events.map((e) => e.type)).toEqual([
        'start',
        'delta',
        'usage',
        'end',
      ]);
    });
  });

  describe('SDK Loading', () => {
    it.skip('should handle SDK loading failure', async () => {
      // This test is skipped because we can't easily test dynamic import failures
      // with the current mock setup
    });
  });
});
