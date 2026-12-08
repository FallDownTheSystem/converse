# AI Provider Configuration Guide

This guide documents all supported AI providers in the Converse MCP Server and their configuration options.

## Supported Providers

### OpenAI
- **API Key Format**: `sk-proj-...` (starts with `sk-`)
- **Get Key**: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- **Environment Variable**: `OPENAI_API_KEY`
- **Supported Models**:
  - `gpt-6.2-sol` (aliases: `gpt-6`, `gpt-6.2`, `gpt-5`, `sol`) - Default OpenAI model (1M context, 128K output); everyday coding, agentic workflows, and professional work at a quarter of the Astra price; effort `low`–`max`
  - `gpt-6.2-astra` (alias: `astra`) - Frontier GPT-6 flagship, 4x the Sol price (1M context, 128K output; effort `low`–`max`)
  - `gpt-6.1-sol` (alias: `gpt-6.1`) - Previous GPT-6.1 Sol (1M context, 128K output), reachable by versioned name only; effort `low`–`max`
  - `gpt-6-sol` - Original GPT-6 Sol (1M context, 128K output), reachable by versioned name only; effort `none`–`max`
  - `gpt-6-luna` (alias: `luna`) - Most efficient GPT-6 for focused, high-volume tasks (1M context, 128K output; effort `none`–`max`)
  - `gpt-6-astra` - Previous GPT-6 Astra, 5x the Sol price, reachable by versioned name only (1M context, 128K output; effort `low`–`max`)
  - `gpt-5.6-sol` (alias: `gpt-5.6`) - Previous flagship GPT-5.6
  - `gpt-5.6-terra` (alias: `terra`) - Lower-cost GPT-5.6, competitive with GPT-5.5
  - `gpt-5.6-luna` - Fastest, most affordable GPT-5.6
  - `gpt-5.4`, `gpt-5.4-mini`, `gpt-5.4-nano`, `gpt-5.4-pro`, `gpt-5-mini`, `gpt-5-nano` - GPT-5.4/GPT-5 family
  - `o3`, `o3-pro`, `o4-mini` - Advanced reasoning models
  - `gpt-4.1` - Large context (1M tokens)
  - `o3-deep-research`, `o4-mini-deep-research` - Deep research models

### Google (Gemini)
- **API Key Format**: `AIzaSy...` (varies)
- **Get Key**: [makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
- **Environment Variable**: `GOOGLE_API_KEY`
- **Supported Models**:
  - `gemini-4-neon` (default; aliases: `neon`, `pro`, `gemini-pro`) - Frontier-level reasoning with fast task completion for complex coding, knowledge work and science; thinking levels low/medium/high/xhigh (default high); paid API tier only (1M unified context, 65K output)
  - `gemini-4-carbon` (alias: `carbon`) - Strongest Gemini model for long-horizon software engineering, scientific reasoning and agentic work; thinking levels low/medium/high; paid API tier only (1M unified context, 65K output)
  - `gemini-4-hydrogen` (alias: `hydrogen`) - Fast Gemini 4 model for everyday coding and agentic workflows; thinking levels low/medium/high/xhigh; available on every API tier (1M unified context, 65K output)
  - `gemini-3.1-pro-preview` (aliases: `gemini-3.1-pro`, `gemini-3`) - Gemini 3.1 Pro reasoning with expanded thinking levels (1M context, 64K output)
  - `gemini-3.5-flash` (aliases: `gemini-3.5`, `flash-3.5`) - Frontier-level agentic and coding performance at Flash speed (1M context, 65K output)
  - `gemini-3.8-flash` (aliases: `gemini-3.8`, `flash-3.8`) - Current-generation Flash with stronger long-horizon agentic performance (1M context, 65K output; thinking levels low/medium/high — no minimal)
  - `gemini-2.5-pro` (alias: `pro 2.5`) - Deep reasoning with thinking budget (1M context, 65K output)
  - `gemini-2.5-flash` (alias: `flash`) - Ultra-fast model with thinking budget (1M context, 65K output)
  - `gemini-2.5-flash-lite` (alias: `flash-lite`) - Lightweight fast model (1M context, 65K output)
- **Note**: The **Antigravity CLI** provider (`agy`, OAuth-based access) serves `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen` and `gemini-3.8-flash`, and it comes before the Google API in bare-name order. When `agy` is installed, bare `pro` and `gemini-pro` resolve to Gemini 4 Neon on Antigravity first, with the Google API as failover; bare `gemini-3.1-pro-preview` routes to the Google API only. The bare name `gemini` is the Antigravity namespace. Use `google:<model>` (e.g. `google:pro`, `google:gemini-2.5-flash`) to always use the Google API. Names only the Google API serves (e.g. `gemini-2.5-pro`, `gemini-3.5-flash`) route there directly.

### X.AI (Grok)
- **API Key Format**: `xai-...` (starts with `xai-`)
- **Get Key**: [console.x.ai](https://console.x.ai/)
- **Environment Variable**: `XAI_API_KEY`
- **Supported Models**:
  - `grok-4.5` (default; aliases: `grok`, `grok-4.5-latest`, `grok-build-latest`) - Flagship model with image input, reasoning content, and native web/X search (500K context)
- **Reasoning**: `reasoning_effort` maps to Grok's `low`/`medium`/`high`. Grok 4.5 always reasons and cannot be turned off, so `none`/`minimal`/`low` clamp to `low`, `medium` stays `medium`, and `high`/`max` clamp to `high`.
- **Web search**: Automatic — native web/X search (Agent Tools) is attached on every Grok 4.5 request; the model decides per-request whether to search, and any citations are returned in metadata.
- **Retired IDs**: Older Grok identifiers (e.g. `grok-4-0709`, `grok-code-fast-1`) are not in the catalog and are rejected as unknown models. Use `grok-4.5`.

### Anthropic (Claude)
- **API Key Format**: `sk-ant-...` (starts with `sk-ant-`)
- **Get Key**: [console.anthropic.com](https://console.anthropic.com/)
- **Environment Variable**: `ANTHROPIC_API_KEY`
- **Supported Models**:
  - `claude-opus-5-5` (aliases `opus`, `opus-5.5`, `claude-opus`) - Default. Flagship Opus for complex agentic coding and deep reasoning; thinking is always on, effort `low`–`max` (1M context, 128K output)
  - `claude-fable-5-2` (aliases `fable`, `claude-fable`, `fable-5.2`) - Most capable model for demanding reasoning and long-horizon agentic work; thinking is always on, and the workspace must keep 30-day data retention (1M context, 128K output)
  - `claude-fable-5` (alias `fable-5`) - First Fable generation (1M context, 128K output)
  - `claude-opus-5` (alias `opus-5`) - Previous Opus generation (1M context, 128K output)
  - `claude-opus-4-8`, `claude-opus-4-7`, `claude-opus-4-6` - Earlier Opus generations with adaptive thinking (128K output)
  - `claude-opus-4-5-20251101`, `claude-opus-4-1-20250805` - Legacy Opus models (64K / 32K output)
  - `claude-sonnet-5-5` (aliases `sonnet`, `sonnet-5.5`, `claude-sonnet`) - Current Sonnet: speed and capability for everyday coding and agentic work; adaptive thinking, effort `low`–`max` (1M context, 128K output)
  - `claude-sonnet-4-6` (alias `sonnet-4.6`) - Previous Sonnet generation with adaptive thinking (64K output)
  - `claude-sonnet-4-5-20250929` - Legacy Sonnet (64K output)
  - `claude-haiku-5-5` (aliases `haiku`, `haiku-5.5`, `claude-haiku`) - Current Haiku: fastest and cheapest Claude for high-volume and latency-sensitive work; adaptive thinking, effort `low`–`max` (1M context, 128K output)
  - `claude-haiku-4-5-20251001` (alias `haiku-4.5`) - Previous Haiku generation with extended thinking (64K output)

### Mistral
- **API Key Format**: 32+ character string
- **Get Key**: [console.mistral.ai](https://console.mistral.ai/)
- **Environment Variable**: `MISTRAL_API_KEY`
- **Supported Models**:
  - `mistral-medium-3-5` (default; aliases: `mistral`, `mistral-medium`, `mistral-medium-latest`) - Frontier-class multimodal model with adjustable reasoning (256K context)
  - `mistral-small-2603` (aliases: `mistral-small`, `mistral-small-latest`) - Hybrid multimodal model unifying instruct, reasoning, and coding (256K context)
  - `mistral-large-2512` (aliases: `mistral-large`, `mistral-large-latest`) - Open-weight MoE flagship, image-capable (256K context)
- **Reasoning**: Mistral exposes only `high` and `none`. On the reasoning-capable models (`mistral-medium-3-5`, `mistral-small-2603`), every enabled `reasoning_effort` level maps to `high` and only `none` disables thinking. `mistral-large-2512` has no adjustable reasoning, so `reasoning_effort` is never sent for it.
- **Images**: `mistral-medium-3-5` and `mistral-small-2603` accept image input; `mistral-large-2512` is text-only.

### DeepSeek
- **API Key Format**: 32+ character string
- **Get Key**: [platform.deepseek.com](https://platform.deepseek.com/)
- **Environment Variable**: `DEEPSEEK_API_KEY`
- **Supported Models**:
  - `deepseek-v4-pro` (default; aliases: `deepseek`, `deepseek-pro`) - Flagship MoE model with thinking mode (1M context, 384K max output, text-only)
  - `deepseek-v4-flash` (alias: `deepseek-flash`) - Faster, lower-cost V4 tier with thinking mode (1M context, 384K max output, text-only)
- **Reasoning**: DeepSeek V4 exposes thinking mode via a `thinking` toggle plus a `reasoning_effort` of `high` or `max`. `none` disables thinking; `minimal`/`low`/`medium`/`high` enable thinking at `high`; `max` enables thinking at `max`.

### OpenRouter
- **API Key Format**: `sk-or-...` (starts with `sk-or-`)
- **Get Key**: [openrouter.ai/keys](https://openrouter.ai/keys)
- **Environment Variables**:
  - `OPENROUTER_API_KEY` - Your API key
  - `OPENROUTER_REFERER` - Optional referer URL (e.g., your GitHub repo) for OpenRouter ranking credit; omitting it is valid
  - `OPENROUTER_TITLE` - Optional title for OpenRouter ranking credit
- **Curated Models** (default `z-ai/glm-5.2`):
  - `z-ai/glm-5.2` (aliases: `glm`, `glm-5.2`) - Large-scale reasoning model, text-only (1M context)
  - `deepseek/deepseek-v4-pro` - DeepSeek V4 Pro reasoning model, text-only (1M context, 384K output)
  - `deepseek/deepseek-v4-flash` - Faster, lower-cost DeepSeek V4 tier, text-only (1M context, 384K output)
  - `qwen/qwen3.7-max` (alias: `qwen3.7-max`) - Flagship Qwen, text-only (1M context)
  - `qwen/qwen3.7-plus` (alias: `qwen3.7-plus`) - Image-capable Qwen (1M context)
  - `moonshotai/kimi-k2.7-code` (alias: `kimi-k2.7-code`) - Coding model, image-capable, reasoning always on (256K context)
  - `moonshotai/kimi-k2.6` (alias: `kimi-k2.6`) - Image-capable general model (256K context)
  - `openrouter/auto` - Auto-selects the best model for your prompt
- **Any other model**: Use the full `provider/model` slug directly (e.g. `anthropic/claude-sonnet-5`, `meta-llama/llama-3.1-405b-instruct`) or the `openrouter:` namespace (e.g. `openrouter:z-ai/glm-5.2`). No extra configuration is needed — slugs route to OpenRouter as-is. A slug absent from OpenRouter's live catalog fails before inference with `MODEL_NOT_FOUND`. See [openrouter.ai/models](https://openrouter.ai/models) for the full catalog.
- **Reasoning**: Per-model. `z-ai/glm-5.2` and the `deepseek/deepseek-v4-*` slugs are effort-tiered (`max` → `xhigh`, other enabled levels → `high`, `none` disables); `qwen/qwen3.7-*` and `moonshotai/kimi-k2.6` are enable/disable only (`none` disables, any other level enables); `moonshotai/kimi-k2.7-code` always reasons and cannot be disabled; `openrouter/auto` lets the router choose.
- **Web search (opt-in, adds cost)**: OpenRouter web search is off by default because it incurs a real per-request charge. Enable it explicitly by appending `:online` to a slug (e.g. `z-ai/glm-5.2:online` or `openrouter:qwen/qwen3.7-max:online`). When enabled, `annotations[].url_citation` citations are captured into metadata. Ordinary requests never attach a web-search plugin.

### Abliteration
- **API Key Format**: `ak_...`
- **Get Key**: [abliteration.ai/console/api-keys](https://abliteration.ai/console/api-keys) ([documentation](https://docs.abliteration.ai))
- **Environment Variable**: `ABLITERATION_API_KEY`
- **API**: OpenAI-compatible Chat Completions API at `https://api.abliteration.ai/v1`
- **Supported Models**:
  - `abliterated-model-large-v2` (default; aliases: `abliterated-large`, `abliterated-large-v2`) - Uncensored, GLM-5.3-derived reasoning model, text-only (1M context, 999,990 max output)
  - `abliterated-model-large` (alias: `abliterated-large-v1`) - Previous large model, GLM-5.2-derived, text-only (1M context, 999,990 max output)
  - `abliterated-model` (aliases: `abliterated`, `abliterated-base`) - Multimodal with image input (256K context, 262,134 max output)
- **Reasoning**: All models reason by default and return `reasoning_content`, streamed as thinking. The large-v2 model supports `low`/`high`/`max` and cannot disable reasoning (`none`/`minimal`/`low` → `low`, `medium`/`high` → `high`, `xhigh`/`max` → `max`). The large model supports `high`/`max` and can disable reasoning (`none` → `none`, `minimal`–`high` → `high`, `xhigh`/`max` → `max`). The base model accepts every level, with `none` disabling reasoning.

### Morse
- **API Key Format**: `sk_morse_...`
- **Get Key**: [console.trymorse.ai](https://console.trymorse.ai) ([documentation](https://trymorse.ai/inference/docs))
- **Environment Variable**: `MORSE_API_KEY`
- **API**: OpenAI-compatible Chat Completions API at `https://inference.trymorse.ai/v1`, open-weight models with zero data retention
- **Supported Models** (route with `morse:`; IDs keep their `vendor/model` form):
  - `deepseek/deepseek-v4.1-flash` (default; alias: `morse-flash`) - Reasoning, image input (1M context, 1,000,000 max output)
  - `z-ai/glm-5.3` (alias: `morse-glm`) - Reasoning, text-only (1M context, 1,048,575 max output)
  - `moonshotai/kimi-k3.1-pro` (alias: `morse-kimi`) - Reasoning, image input (1M context, 1,048,576 max output)
  - `qwen/qwen3-coder` (alias: `morse-coder`) - Coding, text-only, no reasoning (256K context, 65,536 max output)
  - `deepseek-ai/deepseek-v4.1-flash-uncensored` (alias: `morse-uncensored`) - Uncensored reasoning, image input (1M context, 65,536 max output)
- **Reasoning**: DeepSeek V4.1 Flash, Kimi K3.1 Pro and the uncensored model support `none`/`low`/`high`/`max` (`minimal` → `low`, `medium` → `high`, `xhigh` → `max`). GLM 5.3 supports `low`/`high`/`max` and cannot disable reasoning (`none`/`minimal` → `low`). Qwen3 Coder does not reason.

### Codex
- **API Key Format**: Optional (uses ChatGPT login by default)
- **Authentication**: ChatGPT login (system-wide) OR `CODEX_API_KEY`
- **Availability**: The Codex SDK is installed and either `~/.codex/auth.json` exists (from `codex login`; `$CODEX_HOME/auth.json` when `CODEX_HOME` is set) or `CODEX_API_KEY` is set
- **Environment Variables**:
  - `CODEX_API_KEY` - Optional API key for headless deployments
  - `CODEX_SANDBOX_MODE` - Filesystem access control (default: read-only)
  - `CODEX_SKIP_GIT_CHECK` - Skip Git repository validation (default: true)
  - `CODEX_APPROVAL_POLICY` - Command approval behavior (default: never)
  - `CODEX_DEFAULT_MODEL` - Model used for bare `codex` and `auto` (default: `gpt-6.2-astra`; any Codex model ID or alias below). The legacy name `CODEX_MODEL` is honored when `CODEX_DEFAULT_MODEL` is unset.
- **Supported Models**:
  - `codex` - OpenAI Codex agentic coding assistant (GPT-6.2 Astra by default)
  - `codex:<model>` - Same, with an explicit backend from the Codex catalog:
    - `gpt-6.2-astra` (`astra`), `gpt-6.2-sol` (`sol`, `gpt-6`), `gpt-6.1-sol`, `gpt-6-sol`, `gpt-6-luna` (`luna`), `gpt-6-astra`
    - `gpt-5.6-sol` (`gpt-5.6`), `gpt-5.6-terra` (`terra`), `gpt-5.6-luna`, `gpt-5.5`, `gpt-5.3-codex-spark` (`spark`)
  - Names outside this catalog are rejected with suggestions
  - These IDs are also bare names: `gpt-6.2-astra`, `luna` or `terra` alone go to Codex first and fail over to the OpenAI API (see [Model Routing Logic](#model-routing-logic))
  - `reasoning_effort` is clamped onto what the backend accepts (GPT-6 Sol, Luna, and GPT-5.6: `none`–`max`; GPT-6.2 Astra/Sol, GPT-6.1 Sol and GPT-6 Astra: `low`–`max`, no `none`)
  - Thread-based sessions with persistent context
  - Direct filesystem access from working directory
  - Typical response time: 6-20 seconds (longer for complex tasks)

**Key Features:**
- **Thread-Based Sessions**: Maintains full conversation history across requests
- **Local File Access**: Reads files directly from working directory
- **Sandbox Modes**: Configurable filesystem access (read-only, workspace-write, danger-full-access)
- **Approval Policies**: Control command execution behavior
- **Performance**: Slower than API-based providers (6-20 seconds typical, minutes for complex tasks)

**Best Practices:**
- Use `async: true` for Codex requests (long response times)
- Set `CODEX_SANDBOX_MODE=read-only` for safe exploration
- Use `CODEX_APPROVAL_POLICY=never` for headless server deployments
- Always use `continuation_id` for thread continuation

### Gemini (Antigravity CLI)
- **Authentication**: Google OAuth via the Antigravity CLI (`agy`) — no API key needed
- **Setup Required**:
  1. Install the Antigravity CLI (`agy`):
     - Windows (PowerShell): `irm https://antigravity.google/cli/install.ps1 | iex`
     - macOS/Linux: `curl -fsSL https://antigravity.google/cli/install.sh | bash`
  2. Authenticate: run `agy` once interactively and complete the Google OAuth login. This also establishes workspace trust for your home directory (the provider spawns each call in a per-call subdirectory under `~/.converse/agy-runs`).
- **Availability**: The `agy` binary is found on PATH or at the platform install location
- **Environment Variables**:
  - `AGY_DEFAULT_MODEL` - Model used for bare `gemini` and `auto` (default: `gemini-4-neon`, requires a paid Google AI Pro or Ultra plan; Free and Plus plans can use `gemini:flash` or set `AGY_DEFAULT_MODEL=gemini-3.8-flash`)
- **Namespaces**: `gemini`, `agy`, `antigravity`, `gemini-cli` (all equivalent, e.g. `agy:pro`)
- **Supported Models** (text-only — print mode has no image input channel):
  - `gemini-4-neon` (aliases: `neon`, `pro`, `gemini-pro`, ...) - Gemini 4 Neon, paid Pro and Ultra plans, 512K context on Antigravity (default; `gemini` alone = `gemini:gemini-4-neon`; `gemini:pro`); `reasoning_effort: "xhigh"` selects its XHigh variant
  - `gemini-4-carbon` (aliases: `carbon`, `gemini-carbon`, ...) - Gemini 4 Carbon, Ultra only (`gemini:carbon`)
  - `gemini-4-hydrogen` (aliases: `hydrogen`, `gemini-hydrogen`, ...) - Gemini 4 Hydrogen, paid Pro and Ultra plans (`gemini:hydrogen`); `reasoning_effort: "xhigh"` selects its XHigh variant
  - `gemini-3.8-flash` (aliases: `flash`, `gemini-3.8`, `flash-3.8`, ...) - Gemini 3.8 Flash (`gemini:flash`)
  - Every model has Low, Medium, and High variants selected by `reasoning_effort`.

**Key Features:**
- **OAuth Authentication**: Uses your Antigravity Google login instead of API keys
- **Subscription Access**: Leverages the Antigravity weekly compute allowance instead of pay-per-API-call
- **One-shot responses**: The provider shells out to `agy -p` under a pseudo-terminal and returns the full response in a single chunk (no token-level streaming; ~7s minimum per call, ~30-60s for very large prompts)

**Authentication Setup:**
```bash
# Install the Antigravity CLI (agy)
# Windows (PowerShell):
irm https://antigravity.google/cli/install.ps1 | iex
# macOS/Linux:
curl -fsSL https://antigravity.google/cli/install.sh | bash

# Run interactive login (one-time setup) — also establishes workspace trust
agy
```

**Usage Examples:**

*Chat Tool:*
```json
{
  "name": "chat",
  "arguments": {
    "prompt": "Explain async/await in JavaScript",
    "models": ["gemini"]
  }
}
```

*Consensus mode:*
```json
{
  "name": "chat",
  "arguments": {
    "prompt": "Should we use TypeScript for this component?",
    "models": ["gemini", "gpt-5.6", "claude"],
    "mode": "consensus"
  }
}
```

**Best Practices:**
- Authenticate before first use (run `agy` once interactively to log in)
- Use the `google:` namespace for Google API access (e.g., `google:pro`, `google:gemini-2.5-pro`)
- The `gemini:` / `agy:` namespaces always use the Antigravity CLI; bare `pro`, `gemini-pro` and `flash` also use it first when `agy` is installed
- If a call returns an empty response, the CLI is likely not authenticated — run `agy` interactively once

**Differences from Google API Provider:**
- **Authentication**: Google OAuth via `agy` vs API Key (Google API)
- **Billing**: Antigravity subscription/compute allowance vs pay-per-use API
- **Model Routing**: `gemini` / `gemini:<model>` / `agy:<model>` → Antigravity CLI provider; `google:<model>` → Google API provider; bare `pro` and `gemini-pro` resolve to Gemini 4 Neon on Antigravity first, then the Google API on authentication/availability failure. Bare `gemini-3.1-pro-preview` routes to the Google API only. Bare `gemini-3.8-flash` is served by both providers and tries Antigravity first; bare `flash` is Gemini 3.8 Flash on Antigravity but Gemini 2.5 Flash on the Google API, so it does not fail over between them.
- **Images**: Not supported (text-only) vs full multimodal on the Google API provider
- **Permissions**: `agy` runs with `--dangerously-skip-permissions` (headless calls cannot prompt), so every tool request, including shell commands and file writes, is auto-approved. Bare names and `auto` reach it whenever `agy` is installed; use `google:<model>` to keep a request on the plain API.

### Claude Agent SDK
- **Authentication**: Claude Code CLI login (no API key needed)
- **Setup Required**: Authenticate once with `claude login` (Claude Code CLI)
- **Availability**: The Claude Agent SDK is installed and a credential is present: `~/.claude/.credentials.json` (`$CLAUDE_CONFIG_DIR/.credentials.json` when set), or `CLAUDE_CODE_OAUTH_TOKEN` / `ANTHROPIC_API_KEY` in the environment. On macOS the login lives in the Keychain and is assumed present. An expired login is caught at call time, and bare-name/`auto` routing fails over to the next provider.
- **Environment Variables**:
  - `CLAUDE_DEFAULT_MODEL` - Model used for bare `claude` and `auto` (default: `claude-fable-5-2`)
- **Supported Models** (namespaces: `claude`, `claude-code`, `claude-sdk`):
  - `claude` - Defaults to Claude Fable 5.2 (`claude-fable-5-2`)
  - `claude-fable-5-2` (aliases: `fable`, `claude-fable`, `fable-5.2`) - Claude Fable 5.2 (`claude:fable`). Depending on the plan, Claude Code can bill Fable usage to usage credits without asking.
  - `claude-fable-5-1` (alias: `fable-5.1`) - Claude Fable 5.1
  - `claude-fable-5` (alias: `fable-5`) - Claude Fable 5.0
  - `claude-opus-5-5` (aliases: `opus`, `claude-opus`, `opus-5.5`) - Claude Opus 5.5 (`claude:opus`)
  - `claude-opus-5` (alias: `opus-5`) - Claude Opus 5
  - `claude-sonnet-5-5` (aliases: `sonnet`, `claude-sonnet`, `sonnet-5.5`) - Claude Sonnet 5.5 (`claude:sonnet`)
  - `claude-haiku-5-5` (aliases: `haiku`, `claude-haiku`, `haiku-5.5`) - Claude Haiku 5.5 (`claude:haiku`)
  - Names outside this catalog are rejected with suggestions (e.g. `claude:sonnet-4.6` suggests `anthropic:sonnet-4.6`)

**Key Features:**
- **Subscription Access**: Uses your Claude subscription instead of API credits
- **Local File Access**: Reads files directly from the working directory
- **Image Support**: Via the SDK's streaming input mode
- **Reasoning Effort**: `reasoning_effort` maps to the SDK's `effort` option: `low`, `medium`, `high`, `xhigh`, or `max`; `none` and `minimal` become `low`. Omitting it retains the SDK default.
- **Turn Limit**: SDK requests allow up to 100 turns (`maxTurns: 100`).
- **SDK-Managed Parameters**: Sampling parameters are managed internally by the SDK.

**Differences from Anthropic API Provider:**
- **Authentication**: Claude Code login vs `ANTHROPIC_API_KEY`
- **Billing**: Claude subscription vs pay-per-use API
- **Model Routing**: `claude` and `claude:<model>` → SDK provider; `anthropic:<model>` → API provider; bare names both serve as the same model (`fable`, `opus`, `sonnet`, `haiku`, `claude-fable-5-2`, `claude-fable-5`, `claude-opus-5-5`, `claude-opus-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`) → SDK first, then the API on authentication/availability failure; bare names only one of them serves (e.g., `haiku-4.5`, `sonnet-4.6` on the API; `fable-5.1` on the SDK) → that provider.
- **Permissions**: The SDK runs with `bypassPermissions`, and bare names and `auto` reach it whenever it is available. Use `anthropic:<model>` to keep a request on the plain API.

### GitHub Copilot SDK
- **Authentication**: GitHub Copilot subscription via the Copilot CLI (`gh auth login` with an active Copilot subscription) — no API key needed
- **Setup Required**: Authenticate the GitHub CLI and ensure your account has an active Copilot subscription
- **Availability**: The Copilot SDK (`@microsoft/copilot-sdk`) is installed
- **Environment Variables**:
  - `COPILOT_DEFAULT_MODEL` - Model used for bare `copilot` and `auto` (default: `gpt-6.2-sol`). The legacy name `COPILOT_MODEL` is honored when `COPILOT_DEFAULT_MODEL` is unset.
  - `COPILOT_CLI_PATH` - Optional path to a v2-compatible Copilot runtime executable. When set, the runtime runs as a separate stdio process; otherwise the SDK loads its native runtime into the server process (set `COPILOT_SDK_DEFAULT_CONNECTION=stdio` to spawn the SDK's own runtime instead).
- **Supported Models** (namespace-only: reach them with `copilot:`, `github-copilot:` or `copilot-sdk:`, e.g. `copilot:gpt-6.2-sol`; Copilot never serves bare model names):
  - `copilot` - GPT-6.2 Sol, or `COPILOT_DEFAULT_MODEL`
  - OpenAI: `gpt-6.2-sol` (aliases: `gpt-6`, `gpt-6.2`, `gpt-5`, `sol`), `gpt-6.2-astra` (alias: `astra`), `gpt-6.1-sol` (alias: `gpt-6.1`), `gpt-6-sol`, `gpt-6-luna` (alias: `luna`), `gpt-5.6-sol` (alias: `gpt-5.6`), `gpt-5.6-terra`, `gpt-5.6-luna`
  - Anthropic: `claude-opus-5.5` (aliases: `opus`, `claude`; Copilot Pro+/Max/Business/Enterprise), `claude-fable-5.2` (alias: `fable`), `claude-fable-5.1`, `claude-fable-5`, `claude-sonnet-5.5` (alias: `sonnet`), `claude-haiku-5.5` (alias: `haiku`), `claude-sonnet-5`, `claude-opus-5`, `claude-opus-4.8`
  - Google: `gemini-4-neon` (aliases: `gemini`, `neon`, `gemini-4`), `gemini-4-carbon` (alias: `carbon`), `gemini-4-hydrogen` (alias: `hydrogen`), `gemini-3.8-flash` (alias: `gemini-flash`)
- **Reasoning**: The GPT-6 and GPT-5.6 tiers accept `reasoning_effort` (clamped onto Copilot's `low`–`xhigh`).
- **Unknown IDs**: Any other `copilot:<id>` is rejected with suggestions; only the IDs and aliases above are accepted.

**Key Features:**
- **Subscription Access**: Uses your GitHub Copilot subscription instead of API credits
- **Multiple Backends**: OpenAI, Anthropic, and Google models through a single subscription
- **Model IDs**: Lowercase dot-versioned (e.g. `claude-opus-4.8`, `gemini-3.1-pro-preview`)

## Configuration Examples

### Basic Configuration (.env file)
```bash
# Choose one or more providers
OPENAI_API_KEY=sk-proj-your_key_here
ANTHROPIC_API_KEY=sk-ant-your_key_here
MISTRAL_API_KEY=your_mistral_key_here
DEEPSEEK_API_KEY=your_deepseek_key_here

# OpenRouter needs only an API key; any provider/model slug works directly
OPENROUTER_API_KEY=sk-or-your_key_here
ABLITERATION_API_KEY=ak_your_key_here
MORSE_API_KEY=sk_morse_your_key_here
# Optional: referer and title for OpenRouter ranking credit
OPENROUTER_REFERER=https://github.com/YourUsername/YourApp
OPENROUTER_TITLE=Converse

# Codex - Optional API key (uses ChatGPT login by default)
CODEX_API_KEY=your_codex_api_key_here       # Optional if ChatGPT login available
CODEX_SANDBOX_MODE=read-only                 # read-only (default), workspace-write, danger-full-access
CODEX_SKIP_GIT_CHECK=true                    # true (default), false
CODEX_APPROVAL_POLICY=never                  # never (default), untrusted, on-failure, on-request
```

### Default Model Overrides (.env file)

Each provider has a `<PROVIDER>_DEFAULT_MODEL` variable that sets the model used for its bare provider name (`codex`, `openai`, ...) and for `auto`. The value must be a model ID or alias from that provider's list; startup fails with "Did you mean" suggestions otherwise. OpenRouter also accepts any `vendor/model` slug.

```bash
CODEX_DEFAULT_MODEL=gpt-6.2-astra             # CODEX_MODEL is honored as a legacy fallback
CLAUDE_DEFAULT_MODEL=claude-fable-5-2
AGY_DEFAULT_MODEL=gemini-4-neon               # Antigravity CLI (gemini)
COPILOT_DEFAULT_MODEL=gpt-6.2-sol            # COPILOT_MODEL is honored as a legacy fallback
OPENAI_DEFAULT_MODEL=gpt-6.2-sol
GOOGLE_DEFAULT_MODEL=gemini-4-neon
XAI_DEFAULT_MODEL=grok-4.5
ANTHROPIC_DEFAULT_MODEL=claude-opus-5-5
MISTRAL_DEFAULT_MODEL=mistral-medium-3-5
DEEPSEEK_DEFAULT_MODEL=deepseek-v4-pro
OPENROUTER_DEFAULT_MODEL=z-ai/glm-5.2        # any vendor/model slug is accepted
ABLITERATION_DEFAULT_MODEL=abliterated-model-large-v2
MORSE_DEFAULT_MODEL=deepseek/deepseek-v4.1-flash
```

### Claude Configuration (claude_desktop_config.json)
```json
{
  "mcpServers": {
    "converse": {
      "command": "npx",
      "args": ["FallDownTheSystem/converse"],
      "env": {
        "OPENAI_API_KEY": "your_key_here",
        "ANTHROPIC_API_KEY": "your_key_here",
        "MISTRAL_API_KEY": "your_key_here",
        "DEEPSEEK_API_KEY": "your_key_here",
        "OPENROUTER_API_KEY": "your_key_here",
        "ABLITERATION_API_KEY": "ak_your_key_here",
        "MORSE_API_KEY": "sk_morse_your_key_here",
        "OPENROUTER_REFERER": "https://github.com/YourUsername/YourApp",
        "OPENROUTER_TITLE": "Converse"
      }
    }
  }
}
```

## Provider-Specific Features

### Streaming Support
All providers support streaming responses for real-time output.

### Image Support
- **Full Support**: OpenAI, Google, X.AI (Grok 4.5), Anthropic (Claude-4 series, Claude-3-Opus)
- **Mistral**: `mistral-medium-3-5` and `mistral-small-2603` accept images; `mistral-large-2512` is text-only
- **Via OpenRouter**: Depends on the model — `qwen/qwen3.7-plus`, `moonshotai/kimi-k2.7-code`, and `moonshotai/kimi-k2.6` accept images; `z-ai/glm-5.2` and the `deepseek/deepseek-v4-*` slugs are text-only
- **Abliteration**: Only `abliterated-model` accepts images; both large models are text-only, and image requests to them are rejected before sending
- **Morse**: `deepseek/deepseek-v4.1-flash`, `moonshotai/kimi-k3.1-pro` and the uncensored model accept images; `z-ai/glm-5.3` and `qwen/qwen3-coder` are text-only, and image requests to them are rejected before sending
- **No Support**: DeepSeek (native), Codex

### Web Search
- **Automatic where supported**: OpenAI, Google, and X.AI (Grok 4.5, via Agent Tools) attach web search on every request for capable models; the model decides whether to use it
- **OpenRouter (opt-in, adds cost)**: Off by default; append `:online` to a slug to enable it per request (real per-request charge), with citations captured into metadata
- **No Support**: Anthropic, Mistral, DeepSeek, Codex, Abliteration, Morse

### Thinking/Reasoning Modes
- **OpenAI**: GPT-5 family and O3 series models support the `reasoning_effort` parameter (GPT-5.6 accepts `none` through `max`, mapping `minimal` to `low`; GPT-5 Pro is fixed at `high`)
- **Google**:
  - Gemini 3.0 Pro: Thinking levels (low/high) via `reasoning_effort` - always enabled
  - Gemini 2.5 Pro/Flash: Thinking budget (token-based) via `reasoning_effort`
- **Anthropic**: Claude Fable 5 and 5.2, Opus 4.6+, and Sonnet 4.6+ use adaptive thinking (depth controlled by `reasoning_effort` via Anthropic's `effort` parameter); older Claude 4 models use budget-based extended thinking
- **X.AI**: Grok 4.5 maps `reasoning_effort` to `low`/`medium`/`high` and always reasons (cannot be disabled)
- **Mistral**: `mistral-medium-3-5` and `mistral-small-2603` map `reasoning_effort` to `high` (enabled) or `none` (disabled); `mistral-large-2512` has no adjustable reasoning
- **DeepSeek**: V4 models use thinking mode via `reasoning_effort` (`none` disables; enabled levels use `high`, `max` uses `max`)
- **OpenRouter**: Reasoning is per-model (effort-tiered, enable/disable-only, mandatory, or router-chosen — see the OpenRouter section)
- **Abliteration**: All models reason by default and return reasoning traces (`reasoning_content`), streamed as thinking; see the Abliteration section for `reasoning_effort` clamping
- **Morse**: Reasoning models return reasoning traces (`reasoning_content`), streamed as thinking; see the Morse section for `reasoning_effort` clamping
- **Codex**: Thread-based agentic reasoning with persistent context
- **Others**: Standard inference only

### Local Execution
- **Codex**: Runs locally with direct filesystem access and thread-based sessions
- **Claude Agent SDK, Antigravity CLI, Copilot SDK**: Run through a local SDK or CLI using your subscription login
- **All Others**: API-based remote execution

## Model Selection in Tools

When using the chat tool in any mode, specify models using their identifiers:

### Model Routing Logic

Routing is derived entirely from each provider's model list (canonical IDs plus aliases, matched case-insensitively). Every entry in `models` takes one of four forms:

1. **`provider`** — that provider's default model (hardcoded, or `<PROVIDER>_DEFAULT_MODEL`). Namespace tokens:
   - `codex` → Codex
   - `gemini`, `agy`, `antigravity`, `gemini-cli` → Gemini via Antigravity CLI
   - `claude`, `claude-code`, `claude-sdk` → Claude Agent SDK
   - `copilot`, `github-copilot`, `copilot-sdk` → Copilot SDK
   - `openai`, `google`, `xai`, `anthropic`, `mistral`, `deepseek`, `openrouter`, `abliteration`, `ablit`, `morse` → the matching API provider

2. **`provider:model`** — that model on that provider only (e.g. `codex:astra`, `gemini:pro`, `google:pro`, `anthropic:opus`, `copilot:sonnet`). The model must be in that provider's list; there is no failover to another provider.

3. **Bare `model`** — an ID or alias without a namespace goes to the first provider, in this order, whose list contains the name and that is set up: Codex, Antigravity CLI, Claude Agent SDK, OpenAI, Google, X.AI, Anthropic, Mistral, DeepSeek, OpenRouter, Abliteration, Morse.
   - "Set up" means an API key for API providers; for Codex, the SDK plus a login file or `CODEX_API_KEY`; for the Claude Agent SDK, the SDK plus a login file, a macOS login, or `CLAUDE_CODE_OAUTH_TOKEN`/`ANTHROPIC_API_KEY`; for Antigravity, the `agy` binary.
   - If that provider fails with an authentication or availability error (including an expired login, which is only detected at call time), the next set-up provider that serves **the same model** takes over. A provider whose alias of that name points at a different model is never substituted (bare `flash` is Gemini 3.8 Flash on Antigravity and Gemini 2.5 Flash on the Google API).
   - Copilot never serves bare names; use `copilot:<model>`.

4. **`auto`** — the first available provider's default model, in the priority order above with Copilot between the Claude Agent SDK and OpenAI.

**Unknown names are rejected**, never guessed or forwarded: a typo or an unlisted model returns an error with up to three close matches, e.g. `Unknown model "gtp-6-luna". Did you mean: gpt-6-luna, copilot:gpt-6-luna, gpt-5.6-luna?` or `Unknown openai model "spark" in "openai:spark". Did you mean: codex:spark?`.

**OpenRouter slugs** are the one open-ended case: a full `vendor/model` slug (bare, or with the `openrouter:` namespace) routes to OpenRouter and is validated against OpenRouter's live catalog. `openrouter/auto` (aliases `auto-router`, `openrouter-auto`) selects OpenRouter's auto-router.

**Local agent permissions**: Bare names and `auto` reach the local agent providers whenever they are set up. The Antigravity CLI auto-approves every tool request (`--dangerously-skip-permissions`) and the Claude Agent SDK runs with `bypassPermissions`. Name the API provider (`google:pro`, `anthropic:opus`, `openai:gpt-6.2-astra`) to keep a request off the local agents.

Examples:

```text
"gpt-6"                    // Codex (gpt-6.2-sol), else OpenAI API
"openai:gpt-6"             // OpenAI API only
"fable"                    // Claude Agent SDK (claude-fable-5-2), else Anthropic API
"opus"                     // Claude Agent SDK (claude-opus-5-5), else Anthropic API
"anthropic:opus"           // Anthropic API only
"sonnet"                   // Claude Agent SDK (claude-sonnet-5-5), else Anthropic API
"claude"                   // Claude Agent SDK (defaults to Claude Fable 5.2)
"claude:opus"              // Claude Agent SDK (Claude Opus 5.5)
"pro"                      // Antigravity CLI (gemini-4-neon), else Google API
"google:pro"               // Google API only
"gemini-2.5-pro"           // Google API
"grok-4.5"                 // X.AI
"mistral-large"            // Mistral (alias -> mistral-large-2512)
"deepseek"                 // DeepSeek default model (deepseek-v4-pro)
"z-ai/glm-5.2"             // OpenRouter (curated slug)
"z-ai/glm-5.2:online"      // OpenRouter with web search opt-in
"anthropic/claude-sonnet-5" // OpenRouter (any full slug routes as-is)
"openrouter/auto"          // OpenRouter auto-selection
"ablit"                    // Abliteration default model (abliterated-model-large-v2)
"morse:z-ai/glm-5.3"       // Morse only
```

```json
// Consensus mode with multiple providers
{
  "name": "chat",
  "arguments": {
    "prompt": "Which database fits our workload?",
    "models": ["gpt-5.6", "claude", "gemini-2.5-pro"],
    "mode": "consensus"
  }
}
```

## Troubleshooting

### Invalid API Key Errors
- Ensure your API key matches the expected format for each provider
- Check that environment variables are properly set
- Verify API keys are active and have available quota

### Model Not Found
- Use model identifiers or aliases as listed above; anything else is rejected with up to three "Did you mean" suggestions
- Check the namespace: a model must be in that provider's list (`openai:spark` fails and suggests `codex:spark`)
- Aliases can differ per provider (e.g., `gemini:flash` → "gemini-3.8-flash" on the Antigravity CLI, `google:flash` → "gemini-2.5-flash")
- Note: bare "claude" routes to the Claude Agent SDK provider, not the Anthropic API
- A "none is available" error means the model exists but no provider serving it is set up; the message names the setup step for each
- Check provider documentation for model availability in your region

### Rate Limits
- Each provider has different rate limits
- OpenRouter provides unified rate limiting across providers
- Consider using multiple providers for better availability

### OpenRouter Attribution
- `OPENROUTER_REFERER` and `OPENROUTER_TITLE` are optional — set them to your application URL / name for OpenRouter ranking credit
- Omitting them is valid and never blocks a request

### OpenRouter Model Selection
- The 8 curated slugs work out of the box; the default is `z-ai/glm-5.2`
- Any other model works via its full `provider/model` slug or the `openrouter:` namespace — no extra configuration
- The first request to a non-curated slug fetches its capabilities from OpenRouter's live catalog; a slug absent from that catalog fails before inference with `MODEL_NOT_FOUND`
- Append `:online` to a slug to enable web search for that request (adds a real per-request cost)
