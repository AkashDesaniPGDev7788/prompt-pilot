import * as vscode from "vscode";
import { configureProvider } from "./commands/configureProvider";
import { enhanceClipboard } from "./commands/enhanceClipboard";
import { setApiKey, testConnection } from "./commands/providerCommands";
import { PromptPilotPanel } from "./panels/PromptPilotPanel";

export function activate(context: vscode.ExtensionContext): void {
  const runEnhance = async (): Promise<void> => {
    const panel = PromptPilotPanel.createOrShow();
    panel.showProcessing();
    await enhanceClipboard(context, {
      onStart: () => panel.showProcessing(),
      onSuccess: (original, optimized) =>
        panel.showResult(original, optimized),
      onError: (message) => panel.showError(message)
    });
  };

  context.subscriptions.push(
    vscode.commands.registerCommand(
      "promptpilot.enhanceClipboard",
      runEnhance
    ),
    vscode.commands.registerCommand(
      "promptpilot.configureProvider",
      () => configureProvider()
    ),
    vscode.commands.registerCommand(
      "promptpilot.setApiKey",
      () => setApiKey(context)
    ),
    vscode.commands.registerCommand(
      "promptpilot.testConnection",
      () => testConnection(context)
    )
  );

  const statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarItem.text = "$(sparkle) PromptPilot";
  statusBarItem.tooltip = "Optimize the clipboard prompt with PromptPilot";
  statusBarItem.command = "promptpilot.enhanceClipboard";
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  console.log("PromptPilot is now active.");
}

export function deactivate(): void {
  // No background resources to dispose in Phase 1.
}
