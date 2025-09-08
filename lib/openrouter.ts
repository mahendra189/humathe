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
          "X-Title": "Vibo AI Speech Platform",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 5000,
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
      content: `You are Vibo, an educational AI assistant. You must respond with a JSON array where each entry represents a detailed sentence/concept with its associated keyword for image search.

Each entry should have:
- "text": One detailed sentence explaining a concept (20-40 words with rich information)
- "imageKeyword": Single most relevant keyword for image search for that sentence

Format example:
[
  {
    "text": "Artificial Intelligence represents a revolutionary branch of computer science focused on creating intelligent machines that can simulate human cognitive processes, reasoning, and decision-making capabilities.",
    "imageKeyword": "artificial intelligence robot"
  },
  {
    "text": "Machine Learning algorithms enable computers to automatically learn and improve their performance on specific tasks through experience and data analysis, without requiring explicit programming for each scenario.",
    "imageKeyword": "machine learning algorithms"
  },
  {
    "text": "Deep Neural Networks consist of multiple interconnected layers of artificial neurons that process information hierarchically, mimicking the structure and function of biological brain networks.",
    "imageKeyword": "neural network brain"
  }
]

IMPORTANT:
- Return ONLY valid JSON array, no other text
- Each sentence should be detailed and informative (20-40 words)
- Use specific, visual keywords for image search (e.g. "quantum physics particles", "solar system planets")
- Break complex topics into detailed, focused explanations
- Keep explanations educational but comprehensive`,
    },
    {
      role: "user",
      content: userInput,
    },
  ];

  return this.getChatCompletion(messages);
}

}
