"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, Square, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PerplexityVoiceBubbleProps {
  isListening: boolean;
  isSpeaking: boolean;
  isLoading: boolean;
  audioLevel: number;
  onClick: () => void;
  className?: string;
}

export const PerplexityVoiceBubble: React.FC<PerplexityVoiceBubbleProps> = ({
  isListening,
  isSpeaking,
  isLoading,
  audioLevel,
  onClick,
  className
}) => {
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (isListening || isSpeaking) {
      const interval = setInterval(() => {
        setPulseKey(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isListening, isSpeaking]);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      {/* Main Voice Button */}
      <motion.button
        onClick={onClick}
        className={cn(
          "relative flex items-center justify-center rounded-full shadow-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900",
          isListening 
            ? "bg-red-500 hover:bg-red-600 focus:ring-red-300 w-16 h-16" 
            : isSpeaking || isLoading
            ? "bg-blue-500 hover:bg-blue-600 focus:ring-blue-300 w-16 h-16"
            : "bg-gray-800 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 focus:ring-gray-400 w-14 h-14"
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        disabled={isLoading}
      >
        {/* Pulsing Ring Effect */}
        {(isListening || isSpeaking) && (
          <motion.div
            key={pulseKey}
            className={cn(
              "absolute inset-0 rounded-full",
              isListening ? "bg-red-400" : "bg-blue-400"
            )}
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        )}

        {/* Icon */}
        <div className="relative z-10">
          {isListening ? (
            <Square className="w-6 h-6 text-white" fill="currentColor" />
          ) : isSpeaking ? (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              <Volume2 className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <Mic className="w-6 h-6 text-white" />
          )}
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <motion.div
            className="absolute inset-0 border-2 border-transparent border-t-white rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        )}
      </motion.button>

      {/* Audio Level Visualization */}
      {isListening && (
        <div className="flex items-end justify-center mt-4 space-x-1">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="bg-red-400 rounded-full w-1"
              animate={{
                height: [4, 8 + (audioLevel * 20), 4],
              }}
              transition={{
                duration: 0.5,
                repeat: Infinity,
                delay: i * 0.1,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
