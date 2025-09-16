"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface TimelineItem {
  text: string;
  imageKeyword: string;
  imageUrl: string | null;
}

interface ContinuousResponseViewProps {
  timeline: TimelineItem[];
  isLoading: boolean;
}

export const ContinuousResponseView: React.FC<ContinuousResponseViewProps> = ({
  timeline,
  isLoading,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleItems, setVisibleItems] = useState<number>(0);

  useEffect(() => {
    if (timeline.length > visibleItems) {
      const timer = setTimeout(() => {
        setVisibleItems((prev) => Math.min(prev + 1, timeline.length));
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [timeline.length, visibleItems]);

  useEffect(() => {
    if (timeline.length === 0) {
      setVisibleItems(0);
    }
  }, [timeline.length]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [visibleItems]);

  const renderMathContent = (text: string) => {
    // Split text by LaTeX patterns
    const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$]*?\$)/);
    
    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        // Block math
        const math = part.slice(2, -2);
        return <BlockMath key={index} math={math} />;
      } else if (part.startsWith('$') && part.endsWith('$')) {
        // Inline math
        const math = part.slice(1, -1);
        return <InlineMath key={index} math={math} />;
      } else {
        // Regular text
        return <span key={index}>{part}</span>;
      }
    });
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-6"
      style={{ height: "calc(100vh - 160px)" }}
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <AnimatePresence>
          {timeline.slice(0, visibleItems).map((item, index) => (
            <motion.div
              key={`message-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="flex gap-3"
            >
              {/* AI Avatar */}
              <div className="flex-shrink-0 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                Σ
              </div>
              
              {/* Message Bubble */}
              <div className="flex-1 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
                <div className="prose dark:prose-invert max-w-none">
                  {renderMathContent(item.text)}
                </div>
                
                {/* Show diagram if available */}
                {item.imageUrl && (
                  <div className="mt-4 flex justify-center">
                    <img
                      src={item.imageUrl}
                      alt={item.imageKeyword}
                      className="max-w-md rounded-lg border border-gray-300 dark:border-gray-600"
                      style={{ maxHeight: '300px' }}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="flex-shrink-0 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              Σ
            </div>
            <div className="flex-1 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-green-500 border-t-transparent"></div>
                <span className="text-gray-600 dark:text-gray-400">Solving...</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Progress indicator */}
        {timeline.length > 0 && visibleItems < timeline.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-2"
          >
            <div className="text-xs text-gray-500">
              Step {visibleItems} of {timeline.length}
            </div>
            <div className="w-32 h-1 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mt-1 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${(visibleItems / timeline.length) * 100}%` }}
                transition={{ duration: 0.3 }}
                className="h-full bg-green-500 rounded-full"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
