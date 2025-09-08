"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
  const [imageLoadStates, setImageLoadStates] = useState<{
    [key: number]: boolean;
  }>({});

  // Auto-scroll to bottom when new content is added
  useEffect(() => {
    if (containerRef.current && timeline.length > visibleItems) {
      setTimeout(() => {
        containerRef.current?.scrollTo({
          top: containerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 800);
    }
  }, [timeline, visibleItems]);

  // Animate in new items one by one with slower timing
  useEffect(() => {
    if (timeline.length > visibleItems) {
      const timer = setTimeout(() => {
        setVisibleItems((prev) => Math.min(prev + 1, timeline.length));
      }, 1500); // Slower animation timing
      return () => clearTimeout(timer);
    }
  }, [timeline.length, visibleItems]);

  // Reset visible items when timeline resets
  useEffect(() => {
    if (timeline.length === 0) {
      setVisibleItems(0);
      setImageLoadStates({});
    }
  }, [timeline.length]);

  const handleImageLoad = (index: number) => {
    setImageLoadStates((prev) => ({
      ...prev,
      [index]: true,
    }));
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 max-w-full  mx-auto px-72 py-8 overflow-y-auto space-y-12"
      style={{ height: "calc(100vh - 160px)" }}
    >
      <AnimatePresence mode="popLayout">
        {timeline.slice(0, visibleItems).map((item, index) => {
          const isLeftImage = index % 2 === 0;
          const isImageLoaded = imageLoadStates[index];

          return (
            <motion.div
              key={`paragraph-${index}`}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{
                duration: 0.8,
                ease: "easeOut",
                delay: 0.2,
              }}
              className={`flex flex-col lg:flex-row gap-8 items-start ${
                isLeftImage ? "" : "lg:flex-row-reverse"
              }`}
            >
              {/* Dynamic Image Section */}
              {item.imageUrl && (
                <motion.div
                  initial={{
                    opacity: 0,
                    x: isLeftImage ? -30 : 30,
                    scale: 0.9,
                  }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ duration: 1, delay: 0.4 }}
                  className="flex-shrink-0 lg:w-96"
                >
                  <div className="relative group">
                    {/* Image with dynamic aspect ratio */}
                    <div className="relative overflow-hidden rounded-2xl shadow-xl bg-gray-100 dark:bg-gray-800">
                      <motion.img
                        src={item.imageUrl}
                        alt={item.imageKeyword}
                        className={`w-full transition-all duration-500 ${
                          isImageLoaded ? "opacity-100" : "opacity-0"
                        }`}
                        style={{
                          minHeight: "200px",
                          maxHeight: "400px",
                          objectFit: "cover",
                          objectPosition: "center",
                        }}
                        onLoad={() => handleImageLoad(index)}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      {/* Loading shimmer */}
                      {!isImageLoaded && (
                        <div
                          className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 animate-pulse"
                          style={{ minHeight: "200px" }}
                        />
                      )}

                      {/* Image caption overlay */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isImageLoaded ? 1 : 0 }}
                        transition={{ delay: 0.6 }}
                        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent rounded-b-2xl p-4"
                      >
                        <p className="text-white text-sm font-medium text-center">
                          {item.imageKeyword}
                        </p>
                      </motion.div>

                      {/* Hover effect */}
                      {/* 
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-300 rounded-2xl" />
                       */}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Enhanced Text Section */}
              <motion.div
                initial={{ opacity: 0, x: isLeftImage ? 30 : -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="flex-1 space-y-4"
              >
                <motion.p
                  className="text-xl leading-relaxed text-gray-800 dark:text-gray-200 font-normal tracking-wide"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.8 }}
                >
                  {item.text}
                </motion.p>

                {/* Progress indicator */}
                {/* <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '60px' }}
                  transition={{ duration: 0.8, delay: 1 }}
                  className="h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                /> */}
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Enhanced Loading Animation */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-16 space-y-4"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 border-3 border-white border-t-transparent rounded-full"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute inset-1 w-6 h-6 border-2 border-[#908f8f] border-b-transparent rounded-full"
            />
          </div>
          <motion.span
            initial={{ opacity: 0.5 }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-gray-600 dark:text-gray-400 text-sm font-medium"
          >
            Crafting your visual explanation...
          </motion.span>
        </motion.div>
      )}

      {/* Progress indicator for current response */}
      {timeline.length > 0 && visibleItems < timeline.length && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center py-6"
        >
          <div className="flex items-center space-x-2">
            <span className="text-sm text-[#717171] dark:text-[#717171]">
              {visibleItems} of {timeline.length}
            </span>
            <div className="w-24 h-2 bg-gray-200 dark:bg-[#515151] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{
                  width: `${(visibleItems / timeline.length) * 100}%`,
                }}
                transition={{ duration: 0.5 }}
                className="h-full  bg-white rounded-full"
              />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
