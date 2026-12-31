import * as vscode from "vscode";

export async function readClipboard(): Promise<string> {
  return vscode.env.clipboard.readText();
}

export async function writeClipboard(value: string): Promise<void> {
  await vscode.env.clipboard.writeText(value);
}
