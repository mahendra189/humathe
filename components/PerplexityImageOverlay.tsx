"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageItem {
  url: string;
  keyword: string;
  id: string;
}

interface PerplexityImageOverlayProps {
  images: ImageItem[];
  isActive: boolean;
}

export const PerplexityImageOverlay: React.FC<PerplexityImageOverlayProps> = ({ 
  images, 
  isActive 
}) => {
  const [currentImages, setCurrentImages] = useState<Array<{
    url: string;
    keyword: string;
    id: string;
    position: { x: number; y: number };
    show: boolean;
  }>>([]);

  useEffect(() => {
    if (!isActive || images.length === 0) {
      setCurrentImages([]);
      return;
    }

    const interval = setInterval(() => {
      const randomImage = images[Math.floor(Math.random() * images.length)];
      
      // Position images in corners and sides, avoiding center
      const positions = [
        { x: 50, y: 100 }, // Top left
        { x: window.innerWidth - 250, y: 100 }, // Top right
        { x: 50, y: window.innerHeight - 250 }, // Bottom left
        { x: window.innerWidth - 250, y: window.innerHeight - 250 }, // Bottom right
        { x: window.innerWidth / 2 - 100, y: 50 }, // Top center
      ];
      
      const position = positions[Math.floor(Math.random() * positions.length)];

      const newImage = {
        ...randomImage,
        position,
        show: true,
      };

      setCurrentImages(prev => [...prev, newImage]);

      // Remove image after 4 seconds
      setTimeout(() => {
        setCurrentImages(prev => 
          prev.map(img => 
            img.id === newImage.id ? { ...img, show: false } : img
          )
        );
        
        setTimeout(() => {
          setCurrentImages(prev => 
            prev.filter(img => img.id !== newImage.id)
          );
        }, 600);
      }, 4000);
    }, 2500);

    return () => clearInterval(interval);
  }, [images, isActive]);

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      <AnimatePresence>
        {currentImages.map((image) => (
          <motion.div
            key={image.id}
            className="absolute"
            style={{
              left: Math.max(20, Math.min(image.position.x, window.innerWidth - 220)),
              top: Math.max(20, Math.min(image.position.y, window.innerHeight - 180)),
            }}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ 
              opacity: image.show ? 1 : 0, 
              scale: image.show ? 1 : 0.9,
              y: image.show ? 0 : -10
            }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
              <img
                src={image.url}
                alt={image.keyword}
                className="w-48 h-32 object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-300 font-medium truncate">
                  {image.keyword}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
