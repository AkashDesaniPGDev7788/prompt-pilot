import * as vscode from "vscode";

export class PromptPilotPanel {
  private static current: PromptPilotPanel | undefined;

  private readonly panel: vscode.WebviewPanel;

  private constructor(panel: vscode.WebviewPanel) {
    this.panel = panel;
    this.panel.webview.onDidReceiveMessage((message: { command?: string }) => {
      if (message.command === "copy") {
        void vscode.env.clipboard.writeText(this.optimized);
      } else if (message.command === "run") {
        void vscode.commands.executeCommand("promptpilot.enhanceClipboard");
      }
    });
    this.panel.onDidDispose(() => {
      if (PromptPilotPanel.current === this) {
        PromptPilotPanel.current = undefined;
      }
    });
  }

  private optimized = "";

  public static createOrShow(): PromptPilotPanel {
    if (PromptPilotPanel.current) {
      PromptPilotPanel.current.panel.reveal();
      return PromptPilotPanel.current;
    }

    const panel = vscode.window.createWebviewPanel(
      "promptPilot",
      "PromptPilot",
      vscode.ViewColumn.Beside,
      { enableScripts: true }
    );
    panel.iconPath = new vscode.ThemeIcon("sparkle");

    PromptPilotPanel.current = new PromptPilotPanel(panel);
    return PromptPilotPanel.current;
  }

  public showProcessing(): void {
    this.panel.webview.html = this.render(
      "Optimizing your prompt...",
      "PromptPilot is reading the clipboard and contacting your configured AI provider.",
      "",
      ""
    );
  }

  public showResult(original: string, optimized: string): void {
    this.optimized = optimized;
    this.panel.webview.html = this.render(
      "Prompt optimized",
      "The optimized prompt was copied to your clipboard.",
      original,
      optimized
    );
  }

  public showError(message: string): void {
    this.panel.webview.html = this.render(
      "PromptPilot error",
      message,
      "",
      ""
    );
  }

  private render(
    title: string,
    description: string,
    original: string,
    optimized: string
  ): string {
    const hasResult = original.length > 0 || optimized.length > 0;
    const resultHtml = hasResult
      ? `
        <div class="grid">
          <section>
            <h2>Original prompt</h2>
            <pre>${escapeHtml(original)}</pre>
          </section>
          <section>
            <h2>Optimized prompt</h2>
            <pre>${escapeHtml(optimized)}</pre>
          </section>
        </div>
        <div class="actions">
          <button id="copy">Copy optimized prompt</button>
          <button id="run" class="secondary">Optimize again</button>
        </div>`
      : "";

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PromptPilot</title>
  <style>
    body {
      padding: 24px;
      color: var(--vscode-editor-foreground);
      background: var(--vscode-editor-background);
      font-family: var(--vscode-font-family);
    }
    h1 { margin-bottom: 6px; }
    p { color: var(--vscode-descriptionForeground); }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-top: 24px;
    }
    section {
      padding: 16px;
      border: 1px solid var(--vscode-panel-border);
      border-radius: 8px;
      background: var(--vscode-editorWidget-background);
    }
    h2 { font-size: 14px; margin-top: 0; }
    pre {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      margin-bottom: 0;
      line-height: 1.55;
    }
    .actions { display: flex; gap: 10px; margin-top: 18px; }
    button {
      border: 0;
      padding: 8px 14px;
      color: var(--vscode-button-foreground);
      background: var(--vscode-button-background);
      cursor: pointer;
      border-radius: 3px;
    }
    button:hover { background: var(--vscode-button-hoverBackground); }
    button.secondary {
      color: var(--vscode-button-secondaryForeground);
      background: var(--vscode-button-secondaryBackground);
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(description)}</p>
  ${resultHtml}
  <script>
    const vscode = acquireVsCodeApi();
    document.getElementById("copy")?.addEventListener("click", () => {
      vscode.postMessage({ command: "copy" });
    });
    document.getElementById("run")?.addEventListener("click", () => {
      vscode.postMessage({ command: "run" });
    });
  </script>
</body>
</html>`;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
