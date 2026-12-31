import * as vscode from "vscode";
import { readClipboard, writeClipboard } from "../services/ClipboardService";
import { optimizePrompt } from "../services/PromptOptimizer";

export async function enhanceClipboard(
  context: vscode.ExtensionContext,
  callbacks?: {
    onStart?: (original: string) => void;
    onSuccess?: (original: string, optimized: string) => void;
    onError?: (message: string) => void;
  }
): Promise<void> {
  try {
    const original = (await readClipboard()).trim();

    if (!original) {
      callbacks?.onError?.("Clipboard is empty. Copy your prompt first.");
      void vscode.window.showWarningMessage(
        "PromptPilot: Clipboard is empty. Copy your prompt first."
      );
      return;
    }

    if (original.length > 30_000) {
      callbacks?.onError?.(
        "This prompt is too long for the Phase 1 limit (30,000 characters)."
      );
      void vscode.window.showWarningMessage(
        "PromptPilot: This prompt is too long for the Phase 1 limit (30,000 characters)."
      );
      return;
    }

    callbacks?.onStart?.(original);

    const optimized = await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: "PromptPilot is optimizing your prompt...",
        cancellable: false
      },
      async () => optimizePrompt(context, original)
    );

    await writeClipboard(optimized);
    callbacks?.onSuccess?.(original, optimized);
    const action = await vscode.window.showInformationMessage(
      "PromptPilot: Optimized prompt copied to clipboard.",
      "Show Prompt"
    );

    if (action === "Show Prompt") {
      const document = await vscode.workspace.openTextDocument({
        language: "markdown",
        content: optimized
      });
      await vscode.window.showTextDocument(document, { preview: true });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    callbacks?.onError?.(message);
    void vscode.window.showErrorMessage(`PromptPilot: ${message}`);
  }
}
