# PromptPilot

A local-first VS Code extension that rewrites informal multilingual developer prompts into clear, actionable English prompts using an OpenAI-compatible AI API.

## Phase 1 features

- Clipboard prompt optimization
- Status bar button and visual result panel
- NVIDIA NIM, OpenAI, OpenRouter and custom OpenAI-compatible providers
- API keys stored using VS Code SecretStorage
- Configurable model, temperature, token limit and optimization mode
- No mandatory backend

## Requirements

- Node.js 20+
- VS Code 1.90+
- An API key for one supported provider

## Setup

```bash
npm install
npm run compile
```

Open this folder in VS Code and press `F5` to launch an Extension Development Host.

## First-time setup

1. Open Command Palette (`Ctrl+Shift+P`).
2. Run `PromptPilot: Configure AI Provider`.
3. Choose NVIDIA, OpenAI, OpenRouter or Custom.
4. Run `PromptPilot: Set API Key`.
5. Paste your provider API key into the secure input.
6. Run `PromptPilot: Test AI Connection`.

## Use with Claude Code

1. Copy your informal prompt.
2. Click the `PromptPilot` button in the status bar, run `PromptPilot: Enhance Clipboard Prompt` from the Command Palette, or use `Ctrl+Shift+Alt+P`.
3. PromptPilot sends the clipboard text to your configured AI provider.
4. A PromptPilot panel opens beside your editor with the original and optimized prompts.
5. The optimized prompt replaces the clipboard content.
6. Paste it into Claude Code.

**Clipboard note:** The clipboard is replaced only after a successful optimization response.

## Configure settings

Open Settings and search for `PromptPilot`.

You can configure:
- Provider
- Base URL
- Model
- Temperature
- Maximum output tokens
- Optimization mode

## Security

- API keys are stored using VS Code SecretStorage.
- Prompts are sent to the provider you configure.
- Do not paste secrets, credentials, private customer data or proprietary source code unless you are permitted to send them to that provider.
- Phase 1 does not store prompt history.

## Current limitations

- The extension operates on clipboard text; it does not read Claude Code's private chat UI.
- Providers must support the OpenAI Chat Completions API shape.
- Provider model availability, pricing, quotas and free tiers are controlled by each provider.

## Package as VSIX

```bash
npm run package
```

Then install the generated `.vsix` using **Extensions: Install from VSIX...**.
