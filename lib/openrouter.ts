export interface OpenRouterMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface OpenRouterResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenRouterService {
  private apiKey: string;
  private baseUrl = "https://openrouter.ai/api/v1";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getChatCompletion(
    messages: OpenRouterMessage[],
    model: string = "openai/gpt-3.5-turbo"
  ): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin,
          "X-Title": "Humane AI Speech Platform",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 618,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `OpenRouter API error: ${response.status} - ${
            errorData.error?.message || response.statusText
          }`
        );
      }

      const data: OpenRouterResponse = await response.json();
      return data.choices[0]?.message?.content || "No response received.";
    } catch (error) {
      console.error("OpenRouter API error:", error);
      throw error;
    }
  }

  async getEducationalResponse(userInput: string): Promise<string> {
    const messages: OpenRouterMessage[] = [
      {
        role: "system",
        content: `You are a mathematics tutor AI. You must respond with a JSON array where each entry represents a step in solving a mathematical problem. Each entry should have:
      - "text": One step of the solution with LaTeX math properly formatted using $ for inline math and $$ for display math
      - "imageKeyword": Descriptive keyword for any diagram that might help (e.g., "function graph", "triangle diagram", "coordinate plane")

      Format LaTeX properly:
      - Use $f(x) = 3x + 10$ for inline math
      - Use $$f(x) = 3x + 10$$ for display math
      - Use proper LaTeX commands: \\frac{a}{b}, \\sqrt{x}, \\int, \\sum, etc.

      Example response:
      [
        {
          "text": "Given the functions $f(x) = \\frac{3}{4}x + 10$ and $g(x) = x^2 - 3$, let's solve this step by step.",
          "imageKeyword": "function notation"
        },
        {
          "text": "First, I need to find $g(3)$: $$g(3) = 3^2 - 3 = 9 - 3 = 6$$",
          "imageKeyword": "substitution step"
        },
        {
          "text": "Now I can find $f(-2 - g(3)) = f(-2 - 6) = f(-8)$: $$f(-8) = \\frac{3}{4}(-8) + 10 = -6 + 10 = 4$$",
          "imageKeyword": "function composition"
        }
      ]

      IMPORTANT:
      - Return ONLY valid JSON array
      - Each step should be clear and educational
      - Use proper LaTeX formatting
      - Include all work shown step-by-step
      - Make it conversational and easy to understand`,
      },
      {
        role: "user",
        content: userInput,
      },
    ];

    return this.getChatCompletion(messages, "openai/gpt-4");
  }
}
