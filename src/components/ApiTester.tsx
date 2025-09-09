import React, { useState } from 'react';
import { Send, Copy, Key, Globe, Code, Download, BookOpen } from 'lucide-react';

const ApiTester: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [endpoint, setEndpoint] = useState('/api/sessions');
  const [method, setMethod] = useState('GET');
  const [requestBody, setRequestBody] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const baseUrl = 'http://localhost:3001';

  const endpoints = [
    { method: 'POST', path: '/api/generate-key', description: 'Generate Orange API key' },
    { method: 'POST', path: '/api/sessions', description: 'Create new session' },
    { method: 'GET', path: '/api/sessions/:id', description: 'Get session by ID' },
    { method: 'PUT', path: '/api/sessions/:id', description: 'Update session' },
    { method: 'GET', path: '/api/sessions', description: 'List all sessions' },
    { method: 'POST', path: '/api/execute', description: 'Execute PowerShell code' },
    { method: 'GET', path: '/api/docs', description: 'API documentation' }
  ];

  const exampleRequests = {
    'POST /api/sessions': JSON.stringify({
      name: "System Information Script",
      code: "Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion",
      description: "Gets basic system information",
      tags: ["system", "info"]
    }, null, 2),
    'PUT /api/sessions/:id': JSON.stringify({
      code: "Get-Process | Select-Object Name, CPU | Sort-Object CPU -Descending",
      name: "Updated Process Monitor"
    }, null, 2),
    'POST /api/execute': JSON.stringify({
      code: "Get-Date",
      sessionId: "your-session-id-here"
    }, null, 2),
    'POST /api/generate-key': JSON.stringify({}, null, 2)
  };

  const handleRequest = async () => {
    setIsLoading(true);
    try {
      const url = `${baseUrl}${endpoint}`;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }
      
      const config: RequestInit = {
        method,
        headers
      };
      
      if (method !== 'GET' && requestBody) {
        config.body = requestBody;
      }
      
      const res = await fetch(url, config);
      const data = await res.text();
      
      setResponse(`Status: ${res.status} ${res.statusText}\n\n${data}`);
    } catch (error) {
      setResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loadExample = (endpointPath: string) => {
    const key = `${method} ${endpointPath}`;
    const example = exampleRequests[key as keyof typeof exampleRequests];
    if (example) {
      setRequestBody(example);
    }
    setEndpoint(endpointPath);
  };

  const generateCurl = () => {
    let curl = `curl -X ${method} "${baseUrl}${endpoint}"`;
    
    if (apiKey) {
      curl += ` -H "Authorization: Bearer ${apiKey}"`;
    }
    
    if (method !== 'GET' && requestBody) {
      curl += ` -H "Content-Type: application/json" -d '${requestBody.replace(/'/g, "'\\''")}''`;
    }
    
    return curl;
  };

  return (
    <div className="h-full flex flex-col bg-gray-800">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3 mb-4">
          <Globe className="w-6 h-6 text-orange-400" />
          <h2 className="text-2xl font-bold text-white">Orange API Tester</h2>
        </div>
        <p className="text-gray-400">Test and explore the Orange PowerShell Web API endpoints</p>
      </div>
      
      <div className="flex-1 flex">
        {/* Left Panel - Request */}
        <div className="w-1/2 p-6 border-r border-gray-700">
          <div className="space-y-4">
            {/* API Key */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Orange API Key (Optional)
              </label>
              <div className="flex space-x-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="orange_xxxxxxxxxxxxxxxx"
                  className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  onClick={() => setApiKey('')}
                  className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  title="Clear API Key"
                >
                  <Key className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Method and Endpoint */}
            <div className="flex space-x-2">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="/api/sessions"
                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            
            {/* Request Body */}
            {method !== 'GET' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Request Body (JSON)
                </label>
                <textarea
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  placeholder="Enter JSON request body..."
                  rows={8}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono text-sm resize-none"
                />
              </div>
            )}
            
            {/* Actions */}
            <div className="flex space-x-2">
              <button
                onClick={handleRequest}
                disabled={isLoading}
                className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-4 py-2 rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isLoading ? 'Sending...' : 'Send Request'}</span>
              </button>
              
              <button
                onClick={() => navigator.clipboard.writeText(generateCurl())}
                className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-colors"
                title="Copy as cURL"
              >
                <Copy className="w-4 h-4" />
                <span>cURL</span>
              </button>
            </div>
            
            {/* cURL Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                cURL Command
              </label>
              <code className="block bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-green-400 text-sm font-mono whitespace-pre-wrap">
                {generateCurl()}
              </code>
            </div>
          </div>
        </div>
        
        {/* Right Panel - Response & Documentation */}
        <div className="w-1/2 flex flex-col">
          {/* Response */}
          <div className="flex-1 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Response</h3>
              {response && (
                <button
                  onClick={() => navigator.clipboard.writeText(response)}
                  className="flex items-center space-x-1 text-gray-400 hover:text-white text-sm"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </button>
              )}
            </div>
            
            <div className="bg-gray-900 border border-gray-600 rounded-lg h-64 overflow-auto">
              <pre className="p-4 text-sm text-gray-300 whitespace-pre-wrap font-mono">
                {response || 'Send a request to see the response here...'}
              </pre>
            </div>
          </div>
          
          {/* API Endpoints */}
          <div className="border-t border-gray-700 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <BookOpen className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-semibold text-white">Available Endpoints</h3>
            </div>
            
            <div className="space-y-2 max-h-48 overflow-auto">
              {endpoints.map((ep, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-gray-900 rounded-lg hover:bg-gray-700 cursor-pointer transition-colors"
                  onClick={() => {
                    setMethod(ep.method);
                    loadExample(ep.path);
                  }}
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs font-mono ${
                        ep.method === 'GET' ? 'bg-green-600' :
                        ep.method === 'POST' ? 'bg-blue-600' :
                        ep.method === 'PUT' ? 'bg-yellow-600' : 'bg-red-600'
                      }`}>
                        {ep.method}
                      </span>
                      <code className="text-orange-400 text-sm">{ep.path}</code>
                    </div>
                    <p className="text-gray-400 text-xs mt-1">{ep.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTester;