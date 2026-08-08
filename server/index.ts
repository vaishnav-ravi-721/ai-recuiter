import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import http from 'http';
import { Server } from 'socket.io';
import WebSocket from 'ws';
import { DeepgramClient } from '@deepgram/sdk';


import { connectDB } from './db';
import emailRoutes from './routes/emailRoutes';
import aiRoutes from './routes/aiRoutes';
import jobRoutes from './routes/jobRoutes';
import candidateRoutes from './routes/candidateRoutes';
import { transliterateHinglish } from './services/aiService';

dotenv.config();

const app = express();
const PORT = 3000;
app.use((req, res, next) => { console.log('Incoming request:', req.method, req.url); next(); });

app.use(express.json({ limit: '25mb' }));

app.use('/api/emails', emailRoutes);
app.use('/api/gemini', aiRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/candidates', candidateRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Vite Middleware & Static handling
async function startServer() {
  await connectDB();
  
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('a user connected:', socket.id);

    let currentRoom = null;
    let currentUserId = null;
    let dgSocket = null;
    let dgBuffer = [];
    let keepAliveInterval = null;

    socket.on('join-room', (roomId, userId) => {
      currentRoom = roomId;
      currentUserId = userId;
      socket.join(roomId);
      socket.to(roomId).emit('user-connected', userId);
      console.log(`User ${userId} joined room ${roomId}`);
    });

    socket.on('disconnect', () => {
      const roomId = currentRoom;
      const userId = currentUserId;
        if (dgSocket) {
          dgSocket.close();
          dgSocket = null;
        }
        socket.to(roomId).emit('user-disconnected', userId);
        console.log(`User ${userId} disconnected from room ${roomId}`);
      });
      
    socket.on('offer', (offer, toId) => {
      if (currentRoom) socket.to(currentRoom).emit('offer', offer, socket.id);
    });
    socket.on('answer', (answer, toId) => {
      if (currentRoom) socket.to(currentRoom).emit('answer', answer, socket.id);
    });
    socket.on('ice-candidate', (candidate, toId) => {
      if (currentRoom) socket.to(currentRoom).emit('ice-candidate', candidate, socket.id);
    });
    socket.on('transcription', (text, speaker) => {
      if (currentRoom) io.to(currentRoom).emit('transcription', text, speaker);
    });

    socket.on('start-transcription', async (rId, uId) => {
      console.log(`[Deepgram] start-transcription received for room ${rId} user ${uId}`);
      currentRoom = rId;
      currentUserId = uId;
        
        if (dgSocket) return;

        const apiKey = process.env.DEEPGRAM_API_KEY;
        if (!apiKey) {
          console.error('DEEPGRAM_API_KEY is not set');
          return;
        }

        try {
                    const keywords = ['React:2', 'Node.js:2', 'Java:2', 'Spring Boot:2', 'TypeScript:2', 'JavaScript:2', 'Angular:2', 'Vue:2', 'Docker:2', 'Kubernetes:2', 'Redis:2', 'MongoDB:2', 'PostgreSQL:2', 'REST API:2', 'GraphQL:2', 'JWT:2', 'OAuth:2', 'CI/CD:2', 'Git:2', 'GitHub:2', 'AWS:2', 'Azure:2', 'GCP:2', 'Microservices:2', 'Express.js:2', 'Next.js:2'].map(k => `keyterm=${encodeURIComponent(k)}`).join('&');
          const wsUrl = `wss://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true&punctuate=true&interim_results=true&vad_events=true&endpointing=500&utterance_end_ms=2000&${keywords}`;
          
          const live = new WebSocket(wsUrl, {
            headers: {
              Authorization: `Token ${apiKey}`
            }
          });

          dgSocket = live;

          live.on('open', () => {
            if (dgBuffer.length > 0) {
              dgBuffer.forEach(c => live.send(c));
              dgBuffer = [];
            }
            console.log(`Deepgram connected for user ${uId}`);
            keepAliveInterval = setInterval(() => {
              if (live.readyState === WebSocket.OPEN) {
                live.send(JSON.stringify({ type: "KeepAlive" }));
              }
            }, 5000);
          });

          live.on('message', async (dataStr) => {
            try {
              const data = JSON.parse(dataStr.toString());
              if (data.type === "Results" && data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
                const result = data.channel.alternatives[0].transcript;
                const is_final = data.is_final;
                const speech_final = data.speech_final;
                
                if (currentRoom && currentUserId) {
                  io.to(currentRoom).emit('transcription', {
                    text: result || '',
                    speaker: currentUserId,
                    isFinal: is_final,
                    speechFinal: speech_final
                  });
                }
              } else if (data.type === "UtteranceEnd") {
                if (currentRoom && currentUserId) {
                  io.to(currentRoom).emit('transcription', {
                    text: '',
                    speaker: currentUserId,
                    isFinal: true,
                    speechFinal: true,
                    isUtteranceEnd: true
                  });
                }
              }
            } catch (err) {
              console.error('Deepgram message parse error:', err);
            }
          });

          live.on('error', (err) => {
            if (err.message && err.message.includes('WebSocket was closed before the connection was established')) return;
            console.error('Deepgram Error:', err);
          });

          live.on('close', () => {
            console.log(`Deepgram disconnected for user ${uId}`);
            dgSocket = null;
            if (keepAliveInterval) {
              clearInterval(keepAliveInterval);
              keepAliveInterval = null;
            }
            
            if (socket.connected) {
              console.log(`Attempting to reconnect Deepgram for user ${uId}...`);
              setTimeout(() => {
                if (socket.connected && !dgSocket) {
                  socket.emit('deepgram-reconnect-request');
                }
              }, 1000);
            }
          });
        } catch (e) {
          console.error('Failed to create Deepgram socket', e);
        }
      });

    let chunkCount = 0;
    socket.on('audio-chunk', (chunk) => {
      if (chunkCount++ % 20 === 0) console.log(`[Deepgram] audio-chunk received. Total chunks: ${chunkCount}, socket state: ${dgSocket?.readyState}`);
      if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
        dgSocket.send(chunk);
      } else {
        dgBuffer.push(chunk);
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
