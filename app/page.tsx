"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, AlertCircle, ArrowRight, AudioLines, Aperture } from "lucide-react";
import { OpenRouterService } from "@/lib/openrouter";
import { ImageSearchService, ImageResult } from "@/lib/imageSearch";
import { useDarkMode } from "@/hooks/useDarkMode";
import { ContinuousResponseView } from "@/components/ContinuousResponseView";
import { SettingsPopover } from "@/components/SettingsPopover";

const DUMMY_TIMELINE = [
  {
    text: "Artificial Intelligence (AI) is a branch of computer science that aims to create machines that mimic human intelligence.",
    imageKeyword: "artificial intelligence",
    imageUrl:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop",
  },
  {
    text: "Machine Learning is a subset of AI that enables computers to learn and improve from experience without being explicitly programmed.",
    imageKeyword: "machine learning",
    imageUrl:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop",
  },
  {
    text: "Neural networks are computing systems inspired by biological neural networks that constitute animal brains.",
    imageKeyword: "neural network",
    imageUrl:
      "https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=400&h=300&fit=crop",
  },
  {
    text: "Deep Learning uses artificial neural networks with multiple layers to progressively extract higher-level features from raw input.",
    imageKeyword: "deep learning",
    imageUrl:
      "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=400&h=300&fit=crop",
  },
  {
    text: "Natural Language Processing (NLP) helps computers understand, interpret, and manipulate human language.",
    imageKeyword: "natural language processing",
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop",
  },
  {
    text: "Computer Vision enables machines to identify and process visual information from the real world.",
    imageKeyword: "computer vision",
    imageUrl:
      "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=400&h=300&fit=crop",
  },
];
export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [conversationHistory, setConversationHistory] = useState<
    Array<{
      question: string;
      timeline: Array<{
        text: string;
        imageKeyword: string;
        imageUrl: string | null;
      }>;
    }>
  >([
    // {
    //   question: "Hello",
    //   timeline:DUMMY_TIMELINE
    // },
  ]);
  const [error, setError] = useState<string | null>(null);
  const { isDark, toggleDarkMode, isLoaded } = useDarkMode();

  // Initialize services
  const openRouterService = useRef<OpenRouterService | null>(null);
  const imageSearchService = useRef<ImageSearchService>(
    new ImageSearchService()
  );

  useEffect(() => {
    // First try to get from localStorage, then fallback to env
    const savedApiKey = localStorage.getItem("humane-openrouter-api-key");
    const apiKey = savedApiKey || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

    if (apiKey) {
      openRouterService.current = new OpenRouterService(apiKey);
    } else {
      setError("OpenRouter API key not found. Please add it in Settings.");
    }
  }, []);

  const handleApiKeyChange = (newApiKey: string) => {
    if (newApiKey) {
      openRouterService.current = new OpenRouterService(newApiKey);
      setError(null);
    } else {
      openRouterService.current = null;
      setError("OpenRouter API key not found. Please add it in Settings.");
    }
  };

  const handleSubmit = async () => {
  if (!userInput.trim() || !openRouterService.current || isLoading) return;

  const currentQuestion = userInput.trim();
  setUserInput("");
  setIsLoading(true);
  setError(null);

  try {
    const aiResponse = await openRouterService.current.getEducationalResponse(
      currentQuestion
    );

    let timeline = [];
    try {
      // Clean the response first
      const cleanedResponse = aiResponse.trim();
      
      // Check if the response looks like it was truncated
      if (!cleanedResponse.endsWith(']') && !cleanedResponse.endsWith('}]')) {
        console.warn('Response appears truncated, attempting to fix...');
        
        // Try to find the last complete entry
        const lastCompleteEntryIndex = cleanedResponse.lastIndexOf('},');
        if (lastCompleteEntryIndex > 0) {
          const fixedResponse = cleanedResponse.substring(0, lastCompleteEntryIndex + 1) + ']';
          timeline = JSON.parse(fixedResponse);
        } else {
          throw new Error('Response was truncated and could not be recovered');
        }
      } else {
        timeline = JSON.parse(cleanedResponse);
      }

      // Validate the parsed result
      if (!Array.isArray(timeline) || timeline.length === 0) {
        throw new Error('Invalid response format: expected non-empty array');
      }

      // Validate each entry
      timeline = timeline.filter(entry => 
        entry && 
        typeof entry.text === 'string' && 
        typeof entry.imageKeyword === 'string' &&
        entry.text.trim().length > 0 &&
        entry.imageKeyword.trim().length > 0
      );

      if (timeline.length === 0) {
        throw new Error('No valid entries found in response');
      }

    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      console.error("Raw response:", aiResponse);
      setError(`Invalid AI response format: ${parseError.message}`);
      setIsLoading(false);
      return;
    }

    const allKeywords = [
      ...new Set(
        timeline.map((entry: any) => entry.imageKeyword).filter(Boolean)
      ),
    ];

    const fetchedImages = await imageSearchService.current.searchImages(
      allKeywords
    );
    const imageMap = new Map();
    fetchedImages.forEach((img) => {
      imageMap.set(img.keyword.toLowerCase(), img.url);
    });

    // const timelineWithImages = timeline.map((entry: any) => {
    //   const matchingImageUrl = imageMap.get(entry.imageKeyword?.toLowerCase()) || null;
    //   return {
    //     text: entry.text,
    //     imageKeyword: entry.imageKeyword,
    //     imageUrl: matchingImageUrl,
    //   };
    // });

    setConversationHistory((prev) => [
      ...prev,
      {
        question: currentQuestion,
        timeline: timelineWithImages,
      },
    ]);

    setIsLoading(false);
  } catch (error) {
    console.error("Error getting AI response:", error);
    setError(
      error instanceof Error ? error.message : "Failed to get AI response"
    );
    setIsLoading(false);
  }
};


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserInput(e.target.value);
  };

  const handleKeyPress = (e: React.KeyEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const clearError = () => setError(null);

  // Flatten all timeline items from conversation history
  const allTimelineItems = conversationHistory.flatMap((conv) => conv.timeline);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 dark:bg-[#343434] transition-colors flex flex-col">
      {/* Updated Header with Settings Popover */}
      <header className="h-10vh sticky top-0 z-50 bg-white/80 dark:bg-[#343434]/80 backdrop-blur-xl border-b border-gray-200 dark:border-[#484848] px-6 py-2 transition-colors">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-1 bg-[#515151] px-3 py-1 rounded-full justify-center">
            <h1 className="text-lg text-white font-semibold">humane</h1>
            <div className="rounded-full bg-white p-1 flex items-center">
              <ArrowRight size={15} className="text-black" />
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-[#515151] px-3 py-1 rounded-full">
            <div className="rounded-full bg-white p-1 flex items-center">
              <AudioLines size={15} className="text-black" />
            </div>
            <span className="text-white text-sm">nas</span>
            <SettingsPopover
              isDark={isDark}
              toggleDarkMode={toggleDarkMode}
              onApiKeyChange={handleApiKeyChange}
            />
          </div>
        </div>
      </header>

      {/* Error Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="fixed top-20 right-4 z-50 bg-destructive text-destructive-foreground p-4 rounded-lg shadow-lg max-w-sm"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
          >
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm">{error}</p>
                <button
                  onClick={clearError}
                  className="text-xs underline mt-1 hover:no-underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1">
        {/* Content View */}
        <div className="flex-1 overflow-hidden">
          {allTimelineItems.length === 0 && !isLoading ? (
            /* Welcome Screen */
            <div className="flex items-center justify-center h-full">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center max-w-2xl mx-auto px-6"
              >
                <h2 className="text-3xl font-bold text-foreground mb-4">
                  Welcome to humane
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Ask me anything and I'll explain it with visuals, just like
                  reading a textbook.
                </p>
                {!openRouterService.current && (
                  <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                    <p className="text-sm text-orange-700 dark:text-orange-400">
                      💡 Please add your OpenRouter API key in the settings menu
                      to get started.
                    </p>
                  </div>
                )}
              </motion.div>
            </div>
          ) : (
            <ContinuousResponseView
              isLoading={isLoading}
              timeline={allTimelineItems}
            />
          )}
        </div>

        {/* Fixed Input at Bottom */}
        <div className="bg-white/80 dark:bg-[#343434]/80 backdrop-blur-xl border-t border-gray-200 dark:border-[#484848] p-4 ">
          <div className="max-w-3xl mx-auto">
            <div className="flex space-x-3 bg-[#515151] px-4 py-3 rounded-full items-center">
              <Input
                value={userInput}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="What's on your mind today?"
                className="flex-1 text-white placeholder:text-[#999999] text-base border-0 outline-0 bg-transparent focus-visible:outline-0 shadow-none focus-visible:ring-0"
                disabled={isLoading}
                style={{
                  background:'transparent'
                }}
              />
              <Button
                onClick={handleSubmit}
                disabled={
                  !userInput.trim() || isLoading || !openRouterService.current
                }
                className="h-10 w-10 rounded-full hover:bg-white bg-white disabled:opacity-50"
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <Aperture className="p-0 m-0" />
                  </motion.div>
                ) : (
                  <ArrowRight className="text-black w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
