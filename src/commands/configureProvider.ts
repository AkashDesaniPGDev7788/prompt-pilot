import * as vscode from "vscode";
import { getProviderChoices, getProviderConfig } from "../providers/ProviderFactory";

export async function configureProvider(): Promise<void> {
  const choices = getProviderChoices().map((provider) => ({
    label: provider.name,
    description: provider.id,
    detail: provider.baseUrl || "Configure a custom endpoint"
  }));

  const selected = await vscode.window.showQuickPick(choices, {
    title: "PromptPilot: Select AI Provider",
    placeHolder: "Choose an OpenAI-compatible provider"
  });
  if (!selected) return;

  const config = getProviderChoices().find((item) => item.id === selected.description);
  if (!config) return;

  const settings = vscode.workspace.getConfiguration("promptpilot");
  await settings.update("provider", config.id, vscode.ConfigurationTarget.Global);
  await settings.update("baseUrl", config.baseUrl, vscode.ConfigurationTarget.Global);
  await settings.update("model", config.defaultModel, vscode.ConfigurationTarget.Global);

  if (config.id === "custom") {
    const baseUrl = await vscode.window.showInputBox({
      title: "Custom API Base URL",
      prompt: "Enter the OpenAI-compatible base URL, including /v1",
      value: "https://your-provider.example.com/v1",
      ignoreFocusOut: true
    });
    if (!baseUrl) return;
    await settings.update("baseUrl", baseUrl.trim(), vscode.ConfigurationTarget.Global);

    const model = await vscode.window.showInputBox({
      title: "Custom Model ID",
      prompt: "Enter the model identifier",
      ignoreFocusOut: true
    });
    if (!model) return;
    await settings.update("model", model.trim(), vscode.ConfigurationTarget.Global);
  }

  void vscode.window.showInformationMessage(
    `PromptPilot provider set to ${config.name}. Now add its API key.`
  );
}
