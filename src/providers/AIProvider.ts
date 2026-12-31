export interface OptimizeOptions {
  prompt: string;
  systemPrompt: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface AIProvider {
  readonly id: string;
  readonly name: string;
  optimizePrompt(options: OptimizeOptions): Promise<string>;
  testConnection(model: string): Promise<void>;
}

export interface ProviderConfig {
  id: string;
  name: string;
  baseUrl: string;
  defaultModel: string;
}
