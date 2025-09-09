import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Terminal, Code, Settings, Share2, Play, Save, Download, Upload, Link2, Key } from 'lucide-react';
import Editor from './components/Editor';
import SessionBrowser from './components/SessionBrowser';
import ApiTester from './components/ApiTester';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import { SessionProvider } from './contexts/SessionContext';

function AppContent() {
  const [activeTab, setActiveTab] = useState('editor');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  useEffect(() => {
    // Handle Orange links and URL parameters
    const params = new URLSearchParams(location.search);
    const sessionId = params.get('session');
    
    if (sessionId) {
      setActiveTab('editor');
      // Load session in editor
    }
  }, [location]);

  const tabs = [
    { id: 'editor', label: 'Editor', icon: Code },
    { id: 'sessions', label: 'Sessions', icon: Terminal },
    { id: 'api', label: 'API Tester', icon: Settings }
  ];

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col overflow-hidden">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          tabs={tabs}
        />
        
        <main className="flex-1 overflow-hidden bg-gray-800">
          {activeTab === 'editor' && <Editor />}
          {activeTab === 'sessions' && <SessionBrowser onLoadSession={(session) => {
            setActiveTab('editor');
            // Load session logic will be handled by context
          }} />}
          {activeTab === 'api' && <ApiTester />}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <SessionProvider>
      <Router>
        <Routes>
          <Route path="/*" element={<AppContent />} />
        </Routes>
      </Router>
    </SessionProvider>
  );
}

export default App;