import React, { createContext, useContext, useState, useCallback } from 'react';

interface Session {
  id: string;
  name: string;
  code: string;
  description?: string;
  tags?: string[];
  created: string;
  updated: string;
  version: number;
  history?: Array<{
    code: string;
    timestamp: string;
    version: number;
  }>;
  orangeLink: string;
}

interface SessionContextType {
  sessions: Session[];
  currentSession: Session | null;
  loadSessions: () => Promise<void>;
  createSession: (data: Partial<Session>) => Promise<void>;
  updateSession: (id: string, data: Partial<Session>) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  setCurrentSession: (session: Session | null) => void;
  executeCode: (code: string, sessionId?: string) => Promise<any>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

const API_BASE = 'http://localhost:3001/api';

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/sessions`);
      const data = await response.json();
      if (data.success) {
        setSessions(data.sessions);
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  }, []);

  const createSession = useCallback(async (sessionData: Partial<Session>) => {
    try {
      const response = await fetch(`${API_BASE}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sessionData),
      });
      const data = await response.json();
      if (data.success) {
        setSessions(prev => [...prev, data.session]);
        setCurrentSession(data.session);
        return data.session;
      }
    } catch (error) {
      console.error('Failed to create session:', error);
      throw error;
    }
  }, []);

  const updateSession = useCallback(async (id: string, sessionData: Partial<Session>) => {
    try {
      const response = await fetch(`${API_BASE}/sessions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sessionData),
      });
      const data = await response.json();
      if (data.success) {
        setSessions(prev => prev.map(s => s.id === id ? data.session : s));
        if (currentSession?.id === id) {
          setCurrentSession(data.session);
        }
        return data.session;
      }
    } catch (error) {
      console.error('Failed to update session:', error);
      throw error;
    }
  }, [currentSession]);

  const deleteSession = useCallback(async (id: string) => {
    try {
      setSessions(prev => prev.filter(s => s.id !== id));
      if (currentSession?.id === id) {
        setCurrentSession(null);
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
      throw error;
    }
  }, [currentSession]);

  const executeCode = useCallback(async (code: string, sessionId?: string) => {
    try {
      const response = await fetch(`${API_BASE}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          sessionId: sessionId || currentSession?.id,
        }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to execute code:', error);
      throw error;
    }
  }, [currentSession]);

  const contextValue: SessionContextType = {
    sessions,
    currentSession,
    loadSessions,
    createSession,
    updateSession,
    deleteSession,
    setCurrentSession,
    executeCode,
  };

  return (
    <SessionContext.Provider value={contextValue}>
      {children}
    </SessionContext.Provider>
  );
};