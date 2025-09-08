"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Settings, 
  Sun, 
  Moon, 
  Key, 
  Save,
  Eye,
  EyeOff,
  Trash2
} from 'lucide-react';

interface SettingsPopoverProps {
  isDark: boolean;
  toggleDarkMode: () => void;
  onApiKeyChange?: (apiKey: string) => void;
}

export const SettingsPopover: React.FC<SettingsPopoverProps> = ({
  isDark,
  toggleDarkMode,
  onApiKeyChange
}) => {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [open, setOpen] = useState(false);

  // Load API key from localStorage on component mount
  useEffect(() => {
    const savedApiKey = localStorage.getItem('vibo-openrouter-api-key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('vibo-openrouter-api-key', apiKey.trim());
      setSavedMessage('✓ API Key saved successfully!');
      onApiKeyChange?.(apiKey.trim());
      
      // Clear success message after 3 seconds
      setTimeout(() => setSavedMessage(''), 3000);
    } else {
      setSavedMessage('⚠ Please enter a valid API key');
      setTimeout(() => setSavedMessage(''), 3000);
    }
  };

  const handleClearApiKey = () => {
    setApiKey('');
    localStorage.removeItem('vibo-openrouter-api-key');
    setSavedMessage('✓ API Key cleared');
    onApiKeyChange?.('');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return key;
    return key.substring(0, 4) + '••••••••' + key.substring(key.length - 4);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-white hover:bg-gray-600">
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end" sideOffset={8}>
        {/* Header */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Settings</h4>
            <p className="text-sm text-muted-foreground">
              Manage your preferences and API settings.
            </p>
          </div>

          {/* Dark Mode Toggle */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Appearance
            </Label>
            <Button
              onClick={toggleDarkMode}
              variant="outline"
              size="sm"
              className="w-full justify-start"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 mr-2" />
                  Switch to Light Mode
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 mr-2" />
                  Switch to Dark Mode
                </>
              )}
            </Button>
          </div>

          <Separator />

          {/* API Key Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Key className="h-4 w-4 text-blue-500" />
              OpenRouter API Key
            </Label>
            
            <div className="relative">
              <Input
                type={showApiKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your OpenRouter API key"
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* API Key Status */}
            {apiKey && (
              <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                <strong>Current:</strong> {maskApiKey(apiKey)}
              </div>
            )}

            {/* Success/Error Messages */}
            <AnimatePresence>
              {savedMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`text-xs p-2 rounded ${
                    savedMessage.includes('✓') 
                      ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' 
                      : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                  }`}
                >
                  {savedMessage}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handleSaveApiKey}
                size="sm"
                className="flex-1"
                disabled={!apiKey.trim()}
              >
                <Save className="h-3 w-3 mr-1" />
                Save
              </Button>
              <Button
                onClick={handleClearApiKey}
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={!apiKey}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Clear
              </Button>
            </div>

            {/* API Key Help */}
            <div className="text-xs text-muted-foreground space-y-2 p-3 bg-muted/50 rounded">
              <p className="font-medium">💡 How to get your API key:</p>
              <ol className="list-decimal list-inside space-y-1 text-xs">
                <li>Visit <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">openrouter.ai</a></li>
                <li>Sign up or log in to your account</li>
                <li>Go to API Keys section</li>
                <li>Generate a new API key</li>
                <li>Copy and paste it here</li>
              </ol>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
