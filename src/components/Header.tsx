import React, { useState } from 'react';
import { Terminal, Zap, Globe, Key, Share2, Download } from 'lucide-react';

const Header: React.FC = () => {
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);

  const generateApiKey = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/generate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (data.success) {
        setApiKey(data.apiKey);
        setShowApiKey(true);
      }
    } catch (error) {
      console.error('Failed to generate API key:', error);
    }
  };

  return (
    <header className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 shadow-lg border-b border-orange-400/30">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                <Terminal className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Orange</h1>
                <p className="text-orange-100 text-sm">PowerShell Web Sessions</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-2 bg-white/10 rounded-full px-3 py-1">
              <Zap className="w-4 h-4 text-orange-200" />
              <span className="text-orange-100 text-sm">Live Session Active</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={generateApiKey}
              className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm transition-all duration-200"
            >
              <Key className="w-4 h-4" />
              <span className="hidden sm:inline text-sm">Generate API Key</span>
            </button>
            
            <button className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm transition-all duration-200">
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline text-sm">Share Session</span>
            </button>
            
            <div className="flex items-center space-x-2 bg-white/20 rounded-full px-3 py-1">
              <Globe className="w-4 h-4 text-green-300" />
              <span className="text-green-100 text-xs font-medium">Connected</span>
            </div>
          </div>
        </div>
        
        {showApiKey && apiKey && (
          <div className="mt-4 bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Your Orange API Key:</p>
                <code className="text-white font-mono text-sm bg-black/20 px-2 py-1 rounded mt-1 block">
                  {apiKey}
                </code>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(apiKey)}
                className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-sm transition-colors"
              >
                Copy
              </button>
            </div>
            <p className="text-orange-200 text-xs mt-2">
              Use this key for API access. Keep it secure!
            </p>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;