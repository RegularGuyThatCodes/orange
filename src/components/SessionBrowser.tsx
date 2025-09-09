import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit3, Clock, Tag, Link2, Download } from 'lucide-react';
import { useSession } from '../contexts/SessionContext';

interface SessionBrowserProps {
  onLoadSession: (session: any) => void;
}

const SessionBrowser: React.FC<SessionBrowserProps> = ({ onLoadSession }) => {
  const { sessions, loadSessions, createSession, deleteSession, currentSession } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionDescription, setNewSessionDescription] = useState('');

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = !selectedTag || session.tags?.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const allTags = Array.from(new Set(sessions.flatMap(s => s.tags || [])));

  const handleCreateSession = async () => {
    if (!newSessionName.trim()) return;
    
    await createSession({
      name: newSessionName,
      description: newSessionDescription,
      code: '# New PowerShell session\nWrite-Host "Hello from Orange!" -ForegroundColor Green\n',
      tags: []
    });
    
    setNewSessionName('');
    setNewSessionDescription('');
    setShowCreateModal(false);
  };

  const generateShareLink = (session: any) => {
    return `${window.location.origin}?session=${session.id}`;
  };

  return (
    <div className="h-full flex flex-col bg-gray-800">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">PowerShell Sessions</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-500 px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Session</span>
          </button>
        </div>
        
        {/* Search and Filter */}
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search sessions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Sessions List */}
      <div className="flex-1 overflow-auto p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className={`bg-gray-900 border-2 rounded-lg p-4 hover:border-orange-500 transition-all duration-200 cursor-pointer ${
                currentSession?.id === session.id ? 'border-orange-500 bg-orange-500/10' : 'border-gray-700'
              }`}
              onClick={() => onLoadSession(session)}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-white truncate flex-1">{session.name}</h3>
                <div className="flex items-center space-x-1 ml-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(generateShareLink(session));
                    }}
                    className="p-1 text-gray-400 hover:text-orange-400 transition-colors"
                    title="Copy share link"
                  >
                    <Link2 className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSession(session.id);
                    }}
                    className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {session.description && (
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  {session.description}
                </p>
              )}
              
              <div className="flex items-center text-xs text-gray-500 mb-3 space-x-4">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(session.updated).toLocaleDateString()}</span>
                </div>
                
                <span>v{session.version}</span>
              </div>
              
              {session.tags && session.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {session.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="inline-flex items-center space-x-1 bg-orange-600/20 text-orange-400 px-2 py-1 rounded-full text-xs"
                    >
                      <Tag className="w-3 h-3" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              )}
              
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Orange Link: <code className="text-orange-400">orange://{session.id.slice(0, 8)}...</code>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredSessions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No sessions found</p>
              <p className="text-sm">Create a new session or adjust your search criteria</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Create Session Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 w-96 max-w-full mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Create New Session</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Session Name *
                </label>
                <input
                  type="text"
                  value={newSessionName}
                  onChange={(e) => setNewSessionName(e.target.value)}
                  placeholder="My PowerShell Script"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={newSessionDescription}
                  onChange={(e) => setNewSessionDescription(e.target.value)}
                  placeholder="Optional description..."
                  rows={3}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleCreateSession}
                disabled={!newSessionName.trim()}
                className="flex-1 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg transition-colors"
              >
                Create Session
              </button>
              
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionBrowser;