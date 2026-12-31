import * as vscode from "vscode";
import { createProvider, getProviderConfig } from "../providers/ProviderFactory";

export async function setApiKey(
  context: vscode.ExtensionContext
): Promise<void> {
  const config = getProviderConfig();
  const apiKey = await vscode.window.showInputBox({
    title: `PromptPilot: API Key for ${config.name}`,
    prompt: "The key is stored in VS Code SecretStorage, not ordinary settings.",
    password: true,
    ignoreFocusOut: true,
    validateInput: (value) => value.trim().length > 0 ? undefined : "API key cannot be empty."
  });

  if (!apiKey) return;
  await context.secrets.store(`promptpilot.apiKey.${config.id}`, apiKey.trim());
  void vscode.window.showInformationMessage(`PromptPilot: ${config.name} API key saved securely.`);
}

export async function testConnection(
  context: vscode.ExtensionContext
): Promise<void> {
  try {
    const provider = await createProvider(context);
    const config = getProviderConfig();

    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: `Testing ${provider.name} connection...`,
        cancellable: false
      },
      () => provider.testConnection(config.defaultModel)
    );

    void vscode.window.showInformationMessage(
      `PromptPilot: Connected successfully to ${provider.name}.`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    void vscode.window.showErrorMessage(`PromptPilot connection failed: ${message}`);
  }
}
