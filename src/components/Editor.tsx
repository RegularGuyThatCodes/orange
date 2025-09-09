import React, { useState, useEffect, useRef } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { Play, Save, Download, Upload, Copy, Share2, Clock, RotateCcw } from 'lucide-react';
import { useSession } from '../contexts/SessionContext';

const Editor: React.FC = () => {
  const { currentSession, updateSession, executeCode } = useSession();
  const [code, setCode] = useState(currentSession?.code || defaultPowerShellCode);
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [showHistory, setShowHistory] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Initialize WebSocket connection for real-time collaboration
    const ws = new WebSocket('ws://localhost:3001');
    wsRef.current = ws;

    ws.onopen = () => {
      if (currentSession) {
        ws.send(JSON.stringify({
          type: 'join-session',
          sessionId: currentSession.id
        }));
      }
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'code-update' && data.code !== code) {
        setCode(data.code);
      }
    };

    return () => {
      ws.close();
    };
  }, [currentSession]);

  useEffect(() => {
    if (currentSession) {
      setCode(currentSession.code);
    }
  }, [currentSession]);

  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);
    
    // Send real-time updates
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'code-update',
        code: newCode
      }));
    }
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    try {
      const result = await executeCode(code, currentSession?.id);
      setOutput(result.output);
    } catch (error) {
      setOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSave = async () => {
    if (currentSession) {
      await updateSession(currentSession.id, { code });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentSession?.name || 'powershell-script'}.ps1`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (currentSession) {
      const shareUrl = `${window.location.origin}?session=${currentSession.id}`;
      await navigator.clipboard.writeText(shareUrl);
      // Show notification (you could add a toast notification here)
    }
  };

  const loadHistoryVersion = (historyItem: any) => {
    setCode(historyItem.code);
    setShowHistory(false);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-gray-900 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExecute}
              disabled={isExecuting}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>{isExecuting ? 'Executing...' : 'Execute'}</span>
            </button>
            
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
            
            <div className="flex items-center space-x-1 bg-gray-700 rounded-lg p-1">
              <button
                onClick={handleDownload}
                className="p-2 hover:bg-gray-600 rounded transition-colors"
                title="Download Script"
              >
                <Download className="w-4 h-4" />
              </button>
              
              <button
                onClick={handleShare}
                className="p-2 hover:bg-gray-600 rounded transition-colors"
                title="Share Session"
              >
                <Share2 className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="p-2 hover:bg-gray-600 rounded transition-colors"
                title="History"
              >
                <Clock className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">
              {currentSession?.name || 'Untitled Session'}
            </span>
            
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'vs-dark' | 'light')}
              className="bg-gray-700 border border-gray-600 rounded px-3 py-1 text-sm"
            >
              <option value="vs-dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex">
        {/* Editor Panel */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1">
            <MonacoEditor
              height="100%"
              language="powershell"
              theme={theme}
              value={code}
              onChange={handleCodeChange}
              options={{
                fontSize: 14,
                fontFamily: 'JetBrains Mono, Consolas, Monaco, monospace',
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                minimap: { enabled: true },
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
                contextmenu: true,
                folding: true,
                lineNumbersMinChars: 3,
                scrollbar: {
                  vertical: 'auto',
                  horizontal: 'auto'
                }
              }}
            />
          </div>
        </div>
        
        {/* Output Panel */}
        <div className="w-1/2 border-l border-gray-700 bg-gray-900">
          <div className="p-3 bg-gray-800 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-orange-400">Output</h3>
              <button
                onClick={() => setOutput('')}
                className="text-gray-400 hover:text-white text-sm"
              >
                Clear
              </button>
            </div>
          </div>
          
          <div className="h-full p-4 overflow-auto">
            <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
              {output || 'Execute PowerShell code to see output here...'}
            </pre>
          </div>
        </div>
      </div>
      
      {/* History Panel */}
      {showHistory && currentSession?.history && (
        <div className="absolute top-16 right-4 w-80 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-10">
          <div className="p-3 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-orange-400">Version History</h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-white"
              >
                ×
              </button>
            </div>
          </div>
          
          <div className="max-h-96 overflow-auto">
            {currentSession.history.map((item, index) => (
              <div
                key={index}
                className="p-3 border-b border-gray-700 hover:bg-gray-700 cursor-pointer transition-colors"
                onClick={() => loadHistoryVersion(item)}
              >
                <div className="flex items-center space-x-2">
                  <RotateCcw className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-medium">Version {item.version}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(item.timestamp).toLocaleString()}
                </p>
                <div className="mt-2">
                  <code className="text-xs text-gray-300 bg-gray-900 px-2 py-1 rounded block truncate">
                    {item.code.slice(0, 50)}...
                  </code>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const defaultPowerShellCode = `# Orange PowerShell Web Session
# Welcome to your interactive PowerShell environment!

# Example: Get system information
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, TotalPhysicalMemory

# Example: List running processes
Get-Process | Where-Object {$_.CPU -gt 10} | Select-Object Name, CPU, WorkingSet | Sort-Object CPU -Descending

# Example: Get network adapters
Get-NetAdapter | Select-Object Name, InterfaceDescription, LinkSpeed, Status

# Your PowerShell code here...
Write-Host "Welcome to Orange PowerShell Web Environment!" -ForegroundColor Green
`;

export default Editor;