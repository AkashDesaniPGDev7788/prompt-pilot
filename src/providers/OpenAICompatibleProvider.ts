import OpenAI from "openai";
import { AIProvider, OptimizeOptions, ProviderConfig } from "./AIProvider";

export class OpenAICompatibleProvider implements AIProvider {
  readonly id: string;
  readonly name: string;
  private readonly client: OpenAI;

  constructor(config: ProviderConfig, apiKey: string) {
    this.id = config.id;
    this.name = config.name;

    this.client = new OpenAI({
      apiKey,
      baseURL: config.baseUrl,
      timeout: 90_000,
      maxRetries: 2
    });
  }

  async optimizePrompt(options: OptimizeOptions): Promise<string> {
    const nvidiaThinkingOptions =
      this.id === "nvidia"
        ? {
            chat_template_kwargs: {
              enable_thinking: false
            }
          }
        : {};

    const result = await this.client.chat.completions.create({
      model: options.model,
      messages: [
        { role: "system", content: options.systemPrompt },
        { role: "user", content: options.prompt }
      ],
      temperature: options.temperature,
      max_tokens: options.maxTokens,
      stream: false,
      ...nvidiaThinkingOptions
    });

    const content = result.choices[0]?.message?.content;
    if (!content || !content.trim()) {
      throw new Error("The AI provider returned an empty response.");
    }

    return content.trim();
  }

  async testConnection(model: string): Promise<void> {
    const nvidiaThinkingOptions =
      this.id === "nvidia"
        ? {
            chat_template_kwargs: {
              enable_thinking: false
            }
          }
        : {};

    await this.client.chat.completions.create({
      model,
      messages: [{ role: "user", content: "Reply with exactly: PromptPilot connection successful." }],
      max_tokens: 40,
      temperature: 0,
      ...nvidiaThinkingOptions
    });
  }
}
