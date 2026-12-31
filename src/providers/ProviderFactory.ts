import * as vscode from "vscode";
import { AIProvider, ProviderConfig } from "./AIProvider";
import { OpenAICompatibleProvider } from "./OpenAICompatibleProvider";

const PRESETS: Record<string, ProviderConfig> = {
  nvidia: {
    id: "nvidia",
    name: "NVIDIA NIM",
    baseUrl: "https://integrate.api.nvidia.com/v1",
    defaultModel: "nvidia/nemotron-3.5-lightning-30b-a3b"
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4.1-mini"
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openai/gpt-4.1-mini"
  },
  custom: {
    id: "custom",
    name: "Custom OpenAI-compatible API",
    baseUrl: "",
    defaultModel: ""
  }
};

export function getProviderConfig(): ProviderConfig {
  const config = vscode.workspace.getConfiguration("promptpilot");
  const id = config.get<string>("provider", "nvidia");
  const preset = PRESETS[id] ?? PRESETS.nvidia;

  return {
    ...preset,
    baseUrl: config.get<string>("baseUrl", preset.baseUrl).trim(),
    defaultModel: config.get<string>("model", preset.defaultModel).trim()
  };
}

export function getProviderChoices(): ProviderConfig[] {
  return Object.values(PRESETS);
}

export async function createProvider(
  context: vscode.ExtensionContext
): Promise<AIProvider> {
  const config = getProviderConfig();
  if (!config.baseUrl) {
    throw new Error("API base URL is missing. Configure PromptPilot first.");
  }
  if (!config.defaultModel) {
    throw new Error("Model ID is missing. Configure PromptPilot first.");
  }

  const apiKey = await context.secrets.get(`promptpilot.apiKey.${config.id}`);
  if (!apiKey) {
    throw new Error(`No API key saved for ${config.name}. Run "PromptPilot: Set API Key".`);
  }

  return new OpenAICompatibleProvider(config, apiKey);
}
