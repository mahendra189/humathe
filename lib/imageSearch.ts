export interface ImageResult {
  url: string;
  keyword: string;
  id: string;
  source?: string;
  timestamp?: number;
}

export class ImageSearchService {
  private baseUrl: string;

  constructor() {
    // Your local API URL
    this.baseUrl = process.env.NEXT_PUBLIC_IMAGE_API_URL || "http://localhost:5000";
  }

  async searchImages(keywords: string[]): Promise<ImageResult[]> {
    try {
      const response = await fetch(`${this.baseUrl}/batch_search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          queries: keywords
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      return keywords.map(keyword => {
        const result = data.results[keyword];
        return {
          url: result?.image_url || this.getFallbackImageUrl(keyword),
          keyword,
          id: `custom-${keyword}-${Date.now()}`,
          source: result?.source || 'fallback'
        };
      });

    } catch (error) {
      console.error("Error fetching from custom API:", error);
      // Return fallback images
      return keywords.map(keyword => ({
        url: this.getFallbackImageUrl(keyword),
        keyword,
        id: `fallback-${keyword}-${Date.now()}`,
        source: 'fallback'
      }));
    }
  }

  async searchSingleImage(keyword: string): Promise<ImageResult> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search_image?query=${encodeURIComponent(keyword)}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        url: data.image_url,
        keyword,
        id: `custom-${keyword}-${Date.now()}`,
        source: data.source
      };

    } catch (error) {
      console.error(`Error searching for "${keyword}":`, error);
      return {
        url: this.getFallbackImageUrl(keyword),
        keyword,
        id: `fallback-${keyword}-${Date.now()}`,
        source: 'fallback'
      };
    }
  }

  private getFallbackImageUrl(keyword: string): string {
    return `https://via.placeholder.com/400x300/4F46E5/FFFFFF?text=${encodeURIComponent(keyword)}`;
  }

  extractKeywordsFromResponse(response: string): string[] {
    const importantWords = response.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
    const visualWords = response.match(
      /\b(?:tower|building|structure|mountain|ocean|forest|city|bridge|monument|palace|castle|river|lake|park|garden|animal|bird|fish|plant|flower|tree|car|plane|train|ship|house|church|temple|statue|painting|artwork)\b/gi
    ) || [];
    const allKeywords = [...new Set([...importantWords, ...visualWords])];
    return allKeywords.slice(0, 4);
  }

  cleanResponseText(response: string): string {
    return response.replace(/\s+/g, " ").trim();
  }
}
