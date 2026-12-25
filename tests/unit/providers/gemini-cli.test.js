/**
 * Gemini CLI (Antigravity / agy) Provider Unit Tests
 *
 * Covers the pure helpers (buildPrompt, cleanAgyOutput, resolveAgyModel,
 * findAgyBinary), router resolution of the gemini namespace and shared Gemini
 * IDs, and the runAgy subprocess runner with
 * the PTY layer mocked (oversize-prompt file mode + abort handling). No real agy
 * spawns occur in these tests.
 */

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  buildPrompt,
  cleanAgyOutput,
  resolveAgyModel,
  runAgy,
  geminiCliProvider,
} from '../../../src/providers/gemini-cli.js';
import { getProviders } from '../../../src/providers/index.js';
import { ErrorCodes } from '../../../src/providers/interface.js';
import { resolveModelSpec } from '../../../src/utils/modelRouting.js';

const E = '\x1b';
const BEL = '\x07';

describe('Gemini CLI Provider - buildPrompt', () => {
  it('renders a single user turn without role labels', () => {
    const out = buildPrompt([{ role: 'user', content: 'What is 2+2?' }]);
    expect(out).toBe('What is 2+2?');
  });

  it('renders system preamble and multi-turn User/Assistant labels', () => {
    const out = buildPrompt([
      { role: 'system', content: 'Be terse.' },
      { role: 'user', content: 'Hi' },
      { role: 'assistant', content: 'Hello' },
      { role: 'user', content: 'Bye' },
    ]);
    expect(out).toContain('<system>\nBe terse.\n</system>');
    expect(out).toContain('User: Hi');
    expect(out).toContain('Assistant: Hello');
    expect(out).toContain('User: Bye');
  });

  it('flattens text content parts', () => {
    const out = buildPrompt([
      {
        role: 'user',
        content: [
          { type: 'text', text: 'line one' },
          { type: 'text', text: 'line two' },
        ],
      },
    ]);
    expect(out).toBe('line one\nline two');
  });

  it('throws on image content parts', () => {
    expect(() =>
      buildPrompt([
        {
          role: 'user',
          content: [{ type: 'image', source: { data: 'abc' } }],
        },
      ]),
    ).toThrow(/images are not supported/i);
  });

  it('throws on empty messages', () => {
    expect(() => buildPrompt([])).toThrow();
    expect(() => buildPrompt(null)).toThrow();
  });
});

describe('Gemini CLI Provider - cleanAgyOutput', () => {
  it('strips CSI + OSC sequences and trims to the response', () => {
    const raw = `${E}[?9001h${E}[?1004h${E}[?25l${E}[2J${E}[m${E}[Hpong\r\n${E}]0;some title${BEL}${E}[?25h`;
    expect(cleanAgyOutput(raw)).toBe('pong');
  });

  it('rejoins content split by an OSC title sequence', () => {
    const raw = `${E}[HI will list the cur${E}]0;title${BEL}rent dir.\r\nNext.\r\n`;
    expect(cleanAgyOutput(raw)).toBe('I will list the current dir.\nNext.');
  });

  it('resolves spinner carriage-return frames to the last frame', () => {
    const raw = '⠋ Fetching...\r⠙ Fetching...\rDone\r\n';
    expect(cleanAgyOutput(raw)).toBe('Done');
  });

  it('preserves multi-line markdown', () => {
    const raw = '# Title\r\n\r\n- a\r\n- b\r\n\r\n```js\r\nconst x = 1;\r\n```\r\n';
    expect(cleanAgyOutput(raw)).toBe(
      '# Title\n\n- a\n- b\n\n```js\nconst x = 1;\n```',
    );
  });

  it('returns empty string for empty/non-string input', () => {
    expect(cleanAgyOutput('')).toBe('');
    expect(cleanAgyOutput(null)).toBe('');
    expect(cleanAgyOutput(undefined)).toBe('');
  });
});

describe('Gemini CLI Provider - resolveAgyModel', () => {
  it('maps neon names (and an omitted model) to the Neon ID with effort suffix', () => {
    expect(resolveAgyModel('gemini-4-neon')).toBe('gemini-4-neon-high');
    expect(resolveAgyModel('neon')).toBe('gemini-4-neon-high');
    expect(resolveAgyModel('gemini-4')).toBe('gemini-4-neon-high');
    expect(resolveAgyModel()).toBe('gemini-4-neon-high');
    expect(resolveAgyModel('')).toBe('gemini-4-neon-high');
    expect(resolveAgyModel('  ')).toBe('gemini-4-neon-high');
  });

  it('maps pro names to Gemini 4 Neon', () => {
    expect(resolveAgyModel('pro')).toBe('gemini-4-neon-high');
    expect(resolveAgyModel('gemini-pro')).toBe('gemini-4-neon-high');
  });

  it('maps carbon names to Gemini 4 Carbon', () => {
    expect(resolveAgyModel('gemini-4-carbon')).toBe('gemini-4-carbon-high');
    expect(resolveAgyModel('carbon')).toBe('gemini-4-carbon-high');
  });

  it('maps helium names and flash to Gemini Helium', () => {
    expect(resolveAgyModel('gemini-helium')).toBe('gemini-helium-high');
    expect(resolveAgyModel('helium')).toBe('gemini-helium-high');
    expect(resolveAgyModel('flash')).toBe('gemini-helium-high');
  });

  it('clamps reasoning_effort to the tiers of a model without xhigh', () => {
    expect(resolveAgyModel('carbon', 'none')).toBe('gemini-4-carbon-low');
    expect(resolveAgyModel('carbon', 'minimal')).toBe('gemini-4-carbon-low');
    expect(resolveAgyModel('carbon', 'low')).toBe('gemini-4-carbon-low');
    expect(resolveAgyModel('carbon', 'medium')).toBe('gemini-4-carbon-medium');
    expect(resolveAgyModel('carbon', 'high')).toBe('gemini-4-carbon-high');
    expect(resolveAgyModel('carbon', 'xhigh')).toBe('gemini-4-carbon-high');
    expect(resolveAgyModel('carbon', 'max')).toBe('gemini-4-carbon-high');
  });

  it('gives Neon, Hydrogen and Helium their extra xhigh variant', () => {
    for (const id of ['gemini-4-neon', 'gemini-4-hydrogen', 'gemini-helium']) {
      expect(resolveAgyModel(id)).toBe(`${id}-high`);
      expect(resolveAgyModel(id, 'none')).toBe(`${id}-low`);
      expect(resolveAgyModel(id, 'medium')).toBe(`${id}-medium`);
      expect(resolveAgyModel(id, 'high')).toBe(`${id}-high`);
      expect(resolveAgyModel(id, 'xhigh')).toBe(`${id}-xhigh`);
      expect(resolveAgyModel(id, 'max')).toBe(`${id}-xhigh`);
    }
  });

  it('is case-insensitive on catalog names', () => {
    expect(resolveAgyModel('FLASH', 'max')).toBe('gemini-helium-xhigh');
    expect(resolveAgyModel('GEMINI-4-CARBON', 'max')).toBe(
      'gemini-4-carbon-high',
    );
  });

  it('rejects agy display names, namespaced specs and unknown names', () => {
    for (const name of [
      'Gemini Neon (Low)',
      'Gemini Carbon (High)',
      'gemini-3.8-flash',
      'gemini:flash',
      'gemini:pro',
      'gemini',
      'gemini-3.1-pro-preview',
      'gemini-4-argon',
      'gpt-5',
    ]) {
      expect(() => resolveAgyModel(name)).toThrow(
        expect.objectContaining({ code: ErrorCodes.MODEL_NOT_FOUND }),
      );
    }
  });
});

describe('Gemini CLI Provider - router resolution', () => {
  // gemini-cli availability depends on an agy binary being installed and
  // google's on an API key, so each test pins both explicitly.
  function providersWithAgy(available) {
    const providers = getProviders();
    return {
      ...providers,
      'gemini-cli': {
        ...providers['gemini-cli'],
        isAvailable: () => available,
      },
      google: { ...providers.google, isAvailable: () => true },
    };
  }

  it('routes gemini:flash and gemini:pro to gemini-cli', () => {
    const providers = providersWithAgy(true);
    const cases = [
      ['gemini:flash', 'gemini-helium'],
      ['gemini:helium', 'gemini-helium'],
      ['gemini:pro', 'gemini-4-neon'],
      ['gemini:neon', 'gemini-4-neon'],
      ['gemini:carbon', 'gemini-4-carbon'],
      ['GEMINI:FLASH', 'gemini-helium'],
      ['agy:pro', 'gemini-4-neon'],
    ];
    for (const [spec, model] of cases) {
      const result = resolveModelSpec(spec, providers, {});
      expect(result.status).toBe('ok');
      expect(result.providerName).toBe('gemini-cli');
      expect(result.resolvedModel).toBe(model);
    }
  });

  it('routes bare gemini / agy / gemini-cli to the gemini-cli default', () => {
    const providers = providersWithAgy(true);
    for (const spec of ['gemini', 'agy', 'antigravity', 'gemini-cli', 'gemini:']) {
      const result = resolveModelSpec(spec, providers, {});
      expect(result.status).toBe('ok');
      expect(result.providerName).toBe('gemini-cli');
      expect(result.resolvedModel).toBe('gemini-4-neon');
    }
  });

  it('honours the AGY_DEFAULT_MODEL override for bare gemini', () => {
    const result = resolveModelSpec('gemini', providersWithAgy(true), {
      providers: { agydefaultmodel: 'flash' },
    });
    expect(result.status).toBe('ok');
    expect(result.resolvedModel).toBe('gemini-helium');
  });

  it('prefers gemini-cli for shared bare Gemini IDs, with google as failover', () => {
    const providers = providersWithAgy(true);
    for (const spec of ['gemini-pro', 'neon', 'gemini-4-neon']) {
      const result = resolveModelSpec(spec, providers, {});
      expect(result.status).toBe('ok');
      expect(result.providerName).toBe('gemini-cli');
      expect(result.resolvedModel).toBe('gemini-4-neon');
      expect(result.candidates.map((c) => c.providerName)).toEqual([
        'gemini-cli',
        'google',
      ]);
    }
  });

  it('routes bare Gemini IDs to the google API provider when agy is absent', () => {
    const providers = providersWithAgy(false);
    const pro = resolveModelSpec('gemini-pro', providers, {});
    expect(pro.status).toBe('ok');
    expect(pro.providerName).toBe('google');
    expect(pro.resolvedModel).toBe('gemini-4-neon');

    const legacyPro = resolveModelSpec('gemini-3.1-pro-preview', providers, {});
    expect(legacyPro.status).toBe('ok');
    expect(legacyPro.providerName).toBe('google');

    const flash = resolveModelSpec('gemini-flash', providers, {});
    expect(flash.status).toBe('ok');
    expect(flash.providerName).toBe('google');
  });

  it('reports gemini: specs as unavailable when agy is absent', () => {
    const result = resolveModelSpec('gemini:flash', providersWithAgy(false), {});
    expect(result.status).toBe('unavailable');
    expect(result.providerName).toBe('gemini-cli');
  });

  it('rejects unknown gemini: models with suggestions', () => {
    const result = resolveModelSpec('gemini:flsh', providersWithAgy(true), {});
    expect(result.status).toBe('unknown');
    expect(result.providerName).toBe('gemini-cli');
    expect(result.error).toContain('Did you mean');
    expect(result.error).toContain('gemini:flash');
  });
});

describe('Gemini CLI Provider - getModelConfig', () => {
  it('resolves canonical IDs and aliases', () => {
    expect(geminiCliProvider.getModelConfig('gemini-helium')?.modelName).toBe(
      'gemini-helium',
    );
    expect(
      geminiCliProvider.getModelConfig('gemini-4-carbon')?.modelName,
    ).toBe('gemini-4-carbon');
    expect(geminiCliProvider.getModelConfig('flash')?.modelName).toBe(
      'gemini-helium',
    );
    expect(geminiCliProvider.getModelConfig('pro')?.modelName).toBe(
      'gemini-4-neon',
    );
    expect(geminiCliProvider.getModelConfig('Gemini-Pro')?.modelName).toBe(
      'gemini-4-neon',
    );
  });

  it('defaults to Gemini 4 Neon', () => {
    expect(geminiCliProvider.defaultModel).toBe('gemini-4-neon');
    const config = geminiCliProvider.getModelConfig(
      geminiCliProvider.defaultModel,
    );
    expect(config.friendlyName).toContain('Gemini 4 Neon');
    expect(config.contextWindow).toBe(524288);
  });

  it('does not match agy display names or namespaced specs', () => {
    expect(geminiCliProvider.getModelConfig('Gemini Helium (High)')).toBeNull();
    expect(geminiCliProvider.getModelConfig('Gemini Carbon (High)')).toBeNull();
    expect(geminiCliProvider.getModelConfig('gemini:flash')).toBeNull();
    expect(geminiCliProvider.getModelConfig('gemini')).toBeNull();
  });

  it('is keyed by the same model IDs as the google provider', () => {
    const models = geminiCliProvider.getSupportedModels();
    expect(Object.keys(models)).toEqual([
      'gemini-4-neon',
      'gemini-4-carbon',
      'gemini-4-hydrogen',
      'gemini-helium',
    ]);
    for (const id of Object.keys(models)) {
      expect(getProviders().google.getModelConfig(id)).toBeTruthy();
    }
  });

  it('reports all models as text-only', () => {
    for (const config of Object.values(geminiCliProvider.getSupportedModels())) {
      expect(config.supportsImages).toBe(false);
    }
  });

  it('returns null for unknown models', () => {
    expect(geminiCliProvider.getModelConfig('gpt-5')).toBeNull();
    expect(geminiCliProvider.getModelConfig(null)).toBeNull();
  });
});

/**
 * Build a fake @lydell/node-pty module whose spawn() records args and lets the
 * test drive onData/onExit.
 */
function makeFakePty({ killFiresExit = true } = {}) {
  const calls = [];
  let dataCb = null;
  let exitCb = null;
  let killed = false;

  const child = {
    onData(cb) {
      dataCb = cb;
      return { dispose() {} };
    },
    onExit(cb) {
      exitCb = cb;
      return { dispose() {} };
    },
    kill() {
      killed = true;
      // Real ConPTY fires onExit synchronously on kill — exercise the
      // race-hardening that must still reject (not resolve) when terminating.
      if (killFiresExit && exitCb) {
        exitCb({ exitCode: -1 });
      }
    },
  };

  const ptyLib = {
    spawn(binary, args, opts) {
      calls.push({ binary, args, opts });
      return child;
    },
  };

  return {
    ptyLib,
    calls,
    emitData: (s) => dataCb && dataCb(s),
    emitExit: (code) => exitCb && exitCb({ exitCode: code }),
    wasKilled: () => killed,
  };
}

describe('Gemini CLI Provider - runAgy (mocked PTY)', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it('passes a small prompt directly as the -p argv value', async () => {
    const fake = makeFakePty();
    const promise = runAgy({
      prompt: 'hello world',
      model: 'gemini-helium-low',
      timeoutMs: 5000,
      ptyLib: fake.ptyLib,
      agyPath: 'C:/fake/agy.exe',
    });

    // Let the spawn happen, then drive output + exit.
    await Promise.resolve();
    fake.emitData('hello world response');
    fake.emitExit(0);

    const res = await promise;
    expect(res.exitCode).toBe(0);

    const { args } = fake.calls[0];
    expect(args).toContain('--dangerously-skip-permissions');
    const pIdx = args.indexOf('-p');
    expect(args[pIdx + 1]).toBe('hello world');
    const mIdx = args.indexOf('--model');
    expect(args[mIdx + 1]).toBe('gemini-helium-low');
  });

  it('routes an oversize prompt to file mode (argv stays small, prompt.md written)', async () => {
    const fake = makeFakePty();
    const bigPrompt = 'x'.repeat(30000);
    const promise = runAgy({
      prompt: bigPrompt,
      model: 'gemini-4-carbon-high',
      timeoutMs: 5000,
      ptyLib: fake.ptyLib,
      agyPath: 'C:/fake/agy.exe',
    });

    await Promise.resolve();
    fake.emitData('answer');
    fake.emitExit(0);
    await promise;

    const { args } = fake.calls[0];
    expect(args).toContain('--dangerously-skip-permissions');
    const pIdx = args.indexOf('-p');
    const promptArg = args[pIdx + 1];
    // argv carries a short bootstrap, not the 30k-char prompt
    expect(promptArg.length).toBeLessThan(500);
    expect(promptArg).toMatch(/prompt\.md/);
    expect(promptArg).toMatch(/Read the file/i);
  });

  it('kills the PTY and rejects as cancelled when the abort signal fires (kill fires exit)', async () => {
    // killFiresExit: true — the kill()-induced onExit must NOT resolve as a
    // normal exit; the cancellation error wins.
    const fake = makeFakePty({ killFiresExit: true });
    const controller = new AbortController();
    const promise = runAgy({
      prompt: 'hello',
      model: 'gemini-helium-low',
      timeoutMs: 5000,
      signal: controller.signal,
      ptyLib: fake.ptyLib,
      agyPath: 'C:/fake/agy.exe',
    });

    await Promise.resolve();
    controller.abort();

    await expect(promise).rejects.toThrow(/cancelled/i);
    expect(fake.wasKilled()).toBe(true);
  });

  it('force-settles via the post-kill grace timer if onExit never fires', async () => {
    // killFiresExit: false — onExit never comes after kill(); the grace timer
    // must still reject so cancellation can't hang.
    const fake = makeFakePty({ killFiresExit: false });
    const controller = new AbortController();
    const promise = runAgy({
      prompt: 'hello',
      model: 'gemini-helium-low',
      timeoutMs: 5000,
      signal: controller.signal,
      ptyLib: fake.ptyLib,
      agyPath: 'C:/fake/agy.exe',
    });

    await Promise.resolve();
    controller.abort();

    await expect(promise).rejects.toThrow(/cancelled/i);
    expect(fake.wasKilled()).toBe(true);
  });

  it('rejects immediately if the signal is already aborted', async () => {
    const fake = makeFakePty();
    const controller = new AbortController();
    controller.abort();

    await expect(
      runAgy({
        prompt: 'hello',
        model: 'gemini-helium-low',
        timeoutMs: 5000,
        signal: controller.signal,
        ptyLib: fake.ptyLib,
        agyPath: 'C:/fake/agy.exe',
      }),
    ).rejects.toThrow(/cancelled/i);
    // spawn never happened
    expect(fake.calls.length).toBe(0);
  });
});

describe('Gemini CLI Provider - invoke error mapping (mocked PTY)', () => {
  it('surfaces a nonzero exit code and output for the provider to map', async () => {
    const fake = makeFakePty();
    // executeAgy's exit-to-error mapping needs a real provider invoke (covered
    // by integration tests); here we assert runAgy surfaces the raw exit code
    // and output that the provider maps into an error.
    const promise = runAgy({
      prompt: 'hi',
      model: 'gemini-helium-low',
      timeoutMs: 5000,
      ptyLib: fake.ptyLib,
      agyPath: 'C:/fake/agy.exe',
    });
    await Promise.resolve();
    fake.emitData('boom');
    fake.emitExit(1);
    const res = await promise;
    expect(res.exitCode).toBe(1);
    expect(res.output).toContain('boom');
  });

  it('invoke() rejects an image request through buildPrompt', async () => {
    await expect(
      geminiCliProvider.invoke(
        [{ role: 'user', content: [{ type: 'image', source: { data: 'x' } }] }],
        { model: 'gemini-helium', config: {} },
      ),
    ).rejects.toThrow(/images are not supported/i);
  });

  it('invoke() rejects an unknown model before spawning agy', async () => {
    await expect(
      geminiCliProvider.invoke([{ role: 'user', content: 'hi' }], {
        model: 'gemini:flash',
        config: {},
      }),
    ).rejects.toMatchObject({ code: ErrorCodes.MODEL_NOT_FOUND });
  });

  it('invoke() maps a model agy does not offer the account to MODEL_NOT_FOUND', async () => {
    // A fresh module instance with the PTY module mocked and a placeholder agy
    // binary on PATH, so invoke() runs end to end without a real agy.
    const binDir = mkdtempSync(join(tmpdir(), 'agy-fake-'));
    writeFileSync(join(binDir, process.platform === 'win32' ? 'agy.exe' : 'agy'), '');
    const originalPath = process.env.PATH;
    process.env.PATH = `${binDir}${delimiter}${originalPath}`;
    const fake = makeFakePty();
    vi.resetModules();
    vi.doMock('@lydell/node-pty', () => ({ default: fake.ptyLib }));
    try {
      const { geminiCliProvider: provider } = await import(
        '../../../src/providers/gemini-cli.js'
      );
      const promise = provider.invoke([{ role: 'user', content: 'hi' }], {
        config: {},
      });
      await vi.waitFor(() => expect(fake.calls.length).toBe(1));
      fake.emitData(
        'error: invalid model selection (--model "gemini-4-neon-high" --effort ""): model gemini-4-neon-high is not recognized as a known model or custom model in settings\r\nAvailable models:\r\n  Gemini Helium (High)\r\n',
      );
      fake.emitExit(1);
      const error = await promise.catch((e) => e);
      expect(error.code).toBe(ErrorCodes.MODEL_NOT_FOUND);
      expect(error.message).toContain('paid Google AI Pro or Ultra plan');
      expect(error.message).toContain('no longer lists it');
      expect(error.message).toContain('Gemini Helium (High)');
    } finally {
      vi.doUnmock('@lydell/node-pty');
      vi.resetModules();
      process.env.PATH = originalPath;
      rmSync(binDir, { recursive: true, force: true });
    }
  });
});
