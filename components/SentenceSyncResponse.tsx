"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TimelineEntry {
  text: string;
  imageKeyword: string;
  imageUrl: string | null;
}

interface SentenceSyncResponseProps {
  timeline: TimelineEntry[];
  isSpeaking: boolean;
  isVisible: boolean;
}

export const SentenceSyncResponse: React.FC<SentenceSyncResponseProps> = ({
  timeline,
  isSpeaking,
  isVisible,
}) => {
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const typeIntervalRef = React.useRef<NodeJS.Timeout>(null);

  const typeOutSentence = useCallback((text: string) => {
    if (typeIntervalRef.current) {
      clearInterval(typeIntervalRef.current);
    }
    
    setDisplayedText('');
    let charIndex = 0;
    
    typeIntervalRef.current = setInterval(() => {
      if (charIndex <= text.length) {
        setDisplayedText(text.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typeIntervalRef.current!);
      }
    }, 40);
  }, []);

  // Listen for sentence change events
  useEffect(() => {
    const handleSentenceChange = (event: CustomEvent) => {
      const newIndex = event.detail.index;
      if (newIndex >= 0 && newIndex < timeline.length) {
        setCurrentSentenceIndex(newIndex);
        
        const newEntry = timeline[newIndex];
        if (newEntry) {
          // Update image
          if (newEntry.imageUrl) {
            setCurrentImage(newEntry.imageUrl);
          }
          
          // Type out new sentence
          typeOutSentence(newEntry.text);
        }
      }
    };

    window.addEventListener('sentenceChange', handleSentenceChange as EventListener);
    
    return () => {
      window.removeEventListener('sentenceChange', handleSentenceChange as EventListener);
    };
  }, [timeline, typeOutSentence]);

  // Initialize when timeline changes
  useEffect(() => {
    if (timeline.length > 0) {
      setCurrentSentenceIndex(0);
      setCurrentImage(timeline[0]?.imageUrl || null);
      typeOutSentence(timeline[0]?.text || '');
    }
  }, [timeline, typeOutSentence]);

  // Reset when speaking stops
  useEffect(() => {
    if (!isSpeaking) {
      if (typeIntervalRef.current) {
        clearInterval(typeIntervalRef.current);
      }
    }
  }, [isSpeaking]);

  if (!isVisible || !timeline.length) return null;

  return (
    <div className="w-full max-w-7xl mx-auto mb-8">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">V</span>
            </div>
            <span className="text-gray-900 dark:text-white font-medium">Vibo</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-500">
              {currentSentenceIndex + 1} / {timeline.length}
            </div>
            {isSpeaking && (
              <div className="flex items-center space-x-2">
                <motion.div
                  className="w-2 h-2 bg-green-400 rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <span className="text-green-600 dark:text-green-400 text-xs">Speaking</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex">
          
          {/* Left - Text Display */}
          <div className="flex-1 p-8 border-r border-gray-200 dark:border-gray-600">
            <div className="min-h-[200px] flex items-center justify-center">
              <div className="max-w-2xl w-full">
                
                {/* Current Sentence */}
                <motion.p 
                  className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-white leading-relaxed text-center"
                  key={`sentence-${currentSentenceIndex}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {displayedText}
                  {displayedText && displayedText.length < (timeline[currentSentenceIndex]?.text?.length || 0) && (
                    <motion.span 
                      className="inline-block w-1 h-8 bg-blue-500 ml-2"
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                  )}
                </motion.p>

                {/* Progress Dots */}
                <div className="flex justify-center mt-8 space-x-2">
                  {timeline.map((_, index) => (
                    <motion.div
                      key={index}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        index === currentSentenceIndex
                          ? 'bg-blue-500 scale-125'
                          : index < currentSentenceIndex
                          ? 'bg-green-400'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                      animate={index === currentSentenceIndex ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Dynamic Image */}
          <div className="w-96 p-6 flex items-center justify-center bg-gray-50 dark:bg-gray-700">
            <AnimatePresence mode="wait">
              {currentImage ? (
                <motion.div
                  key={`image-${currentSentenceIndex}-${currentImage}`}
                  className="relative w-full h-80 rounded-xl overflow-hidden shadow-2xl"
                  initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 0.8, rotateY: -90 }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                >
                  <img
                    src={currentImage}
                    alt={timeline[currentSentenceIndex]?.imageKeyword || 'Component image'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  
                  {/* Image Label */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    <p className="text-white font-medium text-center">
                      {timeline[currentSentenceIndex]?.imageKeyword}
                    </p>
                  </div>

                  {/* Animated Border */}
                  <motion.div
                    className="absolute inset-0 border-4 border-blue-400 rounded-xl"
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </motion.div>
              ) : (
                <div className="w-full h-80 rounded-xl bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                  <p className="text-gray-500 dark:text-gray-400">Loading image...</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
