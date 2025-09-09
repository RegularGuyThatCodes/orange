import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { WebSocketServer } from 'ws';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../dist')));

// In-memory storage (in production, use a database)
const sessions = new Map();
const apiKeys = new Map();

// WebSocket connections
const connections = new Map();

wss.on('connection', (ws, req) => {
  const connectionId = uuidv4();
  connections.set(connectionId, ws);
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'join-session') {
        ws.sessionId = data.sessionId;
        ws.send(JSON.stringify({
          type: 'joined',
          sessionId: data.sessionId,
          message: 'Connected to session'
        }));
      }
      
      if (data.type === 'code-update') {
        // Broadcast code updates to all clients in the same session
        wss.clients.forEach((client) => {
          if (client !== ws && client.sessionId === ws.sessionId && client.readyState === 1) {
            client.send(JSON.stringify({
              type: 'code-update',
              code: data.code,
              timestamp: new Date().toISOString()
            }));
          }
        });
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });
  
  ws.on('close', () => {
    connections.delete(connectionId);
  });
});

// Generate Orange API key
app.post('/api/generate-key', (req, res) => {
  const apiKey = `orange_${uuidv4().replace(/-/g, '')}`;
  const keyData = {
    key: apiKey,
    created: new Date().toISOString(),
    usage: 0,
    sessions: []
  };
  
  apiKeys.set(apiKey, keyData);
  
  res.json({
    success: true,
    apiKey: apiKey,
    message: 'Orange API key generated successfully'
  });
});

// Create new session
app.post('/api/sessions', (req, res) => {
  const { name, code, description, tags, apiKey } = req.body;
  
  if (apiKey && !apiKeys.has(apiKey)) {
    return res.status(401).json({ error: 'Invalid API key' });
  }
  
  const sessionId = uuidv4();
  const session = {
    id: sessionId,
    name: name || `Session ${sessionId.slice(0, 8)}`,
    code: code || '',
    description: description || '',
    tags: tags || [],
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    version: 1,
    history: [{
      code: code || '',
      timestamp: new Date().toISOString(),
      version: 1
    }],
    apiKey: apiKey || null,
    orangeLink: `orange://${sessionId}`
  };
  
  sessions.set(sessionId, session);
  
  if (apiKey) {
    const keyData = apiKeys.get(apiKey);
    keyData.sessions.push(sessionId);
    keyData.usage++;
  }
  
  res.json({
    success: true,
    session: session,
    orangeLink: session.orangeLink,
    curlCommand: `curl -X GET "http://localhost:${port}/api/sessions/${sessionId}"`
  });
});

// Get session by ID
app.get('/api/sessions/:id', (req, res) => {
  const sessionId = req.params.id;
  const session = sessions.get(sessionId);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  
  res.json({
    success: true,
    session: session,
    curlCommand: `curl -X PUT "http://localhost:${port}/api/sessions/${sessionId}" -H "Content-Type: application/json" -d '{"code":"your powershell code here"}'`
  });
});

// Update session
app.put('/api/sessions/:id', (req, res) => {
  const sessionId = req.params.id;
  const { code, name, description, tags } = req.body;
  const session = sessions.get(sessionId);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  
  // Update session
  if (code !== undefined) session.code = code;
  if (name !== undefined) session.name = name;
  if (description !== undefined) session.description = description;
  if (tags !== undefined) session.tags = tags;
  
  session.updated = new Date().toISOString();
  session.version++;
  
  // Add to history if code changed
  if (code !== undefined) {
    session.history.push({
      code: code,
      timestamp: new Date().toISOString(),
      version: session.version
    });
  }
  
  res.json({
    success: true,
    session: session,
    message: 'Session updated successfully'
  });
});

// Get all sessions
app.get('/api/sessions', (req, res) => {
  const { apiKey, tag } = req.query;
  
  let sessionList = Array.from(sessions.values());
  
  if (apiKey) {
    const keyData = apiKeys.get(apiKey);
    if (!keyData) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    sessionList = sessionList.filter(s => keyData.sessions.includes(s.id));
  }
  
  if (tag) {
    sessionList = sessionList.filter(s => s.tags.includes(tag));
  }
  
  res.json({
    success: true,
    sessions: sessionList,
    total: sessionList.length
  });
});

// Execute PowerShell via Orange API
app.post('/api/execute', (req, res) => {
  const { code, sessionId, apiKey } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'PowerShell code required' });
  }
  
  // Simulate PowerShell execution (in production, use actual PowerShell integration)
  const simulatedOutput = `Orange PowerShell Simulator
> ${code}

[Simulated Output]
Command executed successfully in Orange environment.
Session: ${sessionId || 'anonymous'}
Timestamp: ${new Date().toISOString()}

Note: This is a simulation. In production, integrate with actual PowerShell execution.`;
  
  const result = {
    success: true,
    output: simulatedOutput,
    sessionId: sessionId,
    executedAt: new Date().toISOString(),
    curlEquivalent: `curl -X POST "http://localhost:${port}/api/execute" -H "Content-Type: application/json" -d '{"code":"${code}","sessionId":"${sessionId}"}'`
  };
  
  res.json(result);
});

// Orange link resolver
app.get('/orange/:sessionId', (req, res) => {
  const sessionId = req.params.sessionId;
  const session = sessions.get(sessionId);
  
  if (!session) {
    return res.status(404).json({ error: 'Orange session not found' });
  }
  
  // Redirect to web interface with session loaded
  res.redirect(`/?session=${sessionId}`);
});

// API documentation
app.get('/api/docs', (req, res) => {
  const docs = {
    title: 'Orange PowerShell Web API',
    version: '1.0.0',
    description: 'API for managing PowerShell sessions in Orange',
    endpoints: {
      'POST /api/generate-key': 'Generate new Orange API key',
      'POST /api/sessions': 'Create new PowerShell session',
      'GET /api/sessions/:id': 'Get session by ID',
      'PUT /api/sessions/:id': 'Update session',
      'GET /api/sessions': 'List all sessions (with optional filtering)',
      'POST /api/execute': 'Execute PowerShell code',
      'GET /orange/:sessionId': 'Orange link resolver',
      'GET /api/docs': 'This documentation'
    },
    examples: {
      createSession: `curl -X POST "http://localhost:${port}/api/sessions" -H "Content-Type: application/json" -d '{"name":"My PowerShell Script","code":"Get-Process | Select-Object Name,CPU"}'`,
      getSession: `curl -X GET "http://localhost:${port}/api/sessions/{sessionId}"`,
      updateSession: `curl -X PUT "http://localhost:${port}/api/sessions/{sessionId}" -H "Content-Type: application/json" -d '{"code":"Updated PowerShell code"}'`,
      executeCode: `curl -X POST "http://localhost:${port}/api/execute" -H "Content-Type: application/json" -d '{"code":"Get-Date","sessionId":"{sessionId}"}'`
    }
  };
  
  res.json(docs);
});

// Serve React app for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

server.listen(port, () => {
  console.log(`🟠 Orange PowerShell Web Server running on http://localhost:${port}`);
  console.log(`🔗 API Documentation: http://localhost:${port}/api/docs`);
});