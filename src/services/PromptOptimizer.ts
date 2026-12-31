import * as vscode from "vscode";
import { createProvider } from "../providers/ProviderFactory";
import { buildSystemPrompt, OptimizationMode } from "../prompts/systemPrompt";

export async function optimizePrompt(
  context: vscode.ExtensionContext,
  prompt: string
): Promise<string> {
  const config = vscode.workspace.getConfiguration("promptpilot");
  const mode = config.get<OptimizationMode>("mode", "senior");
  const provider = await createProvider(context);

  return provider.optimizePrompt({
    prompt,
    systemPrompt: buildSystemPrompt(mode),
    model: config.get<string>("model", "nvidia/nemotron-3.5-lightning-30b-a3b"),
    temperature: config.get<number>("temperature", 0.2),
    maxTokens: config.get<number>("maxTokens", 1800)
  });
}
