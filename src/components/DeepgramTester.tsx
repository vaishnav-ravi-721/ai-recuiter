import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader, X, MessageSquare } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

export const DeepgramTester: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  const [status, setStatus] = useState<string>('Idle');
  const [audioLevel, setAudioLevel] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleStorageChange = () => {
      const show = localStorage.getItem('show_transcription_tester') === 'true';
      setIsVisible(show);
      if (!show && isOpen) {
        setIsOpen(false);
        stopRecording();
      }
    };
    
    // Initial check
    handleStorageChange();
    
    // Listen for storage events (if changed in another tab or same window depending on custom event)
    window.addEventListener('storage', handleStorageChange);
    
    // Custom polling or interval since localStorage changes in the same window don't trigger 'storage' event
    const interval = setInterval(handleStorageChange, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [isOpen]);
  
  const socketRef = useRef<Socket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = async () => {
    try {
      setStatus('Requesting mic access...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      // Setup audio visualization
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      let animationId: number;
      const drawVisualizer = () => {
        if (!streamRef.current || !streamRef.current.active) {
          cancelAnimationFrame(animationId);
          return;
        }
        animationId = requestAnimationFrame(drawVisualizer);
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        setAudioLevel(average);
      };
      drawVisualizer();
      
      socketRef.current = io(window.location.origin);
      
      socketRef.current.on('connect', () => {
        setStatus('Socket connected. Starting transcription...');
        socketRef.current?.emit('join-room', 'test-room', 'tester');
        socketRef.current?.emit('start-transcription', 'test-room', 'tester');
      });
      
      
      socketRef.current.on('transcription', (data) => {
        if (data.isFinal) {
          const originalText = data.text;
          setTranscript(prev => (prev + ' ' + originalText).trim());
          
          if (/[\u0900-\u097F]/.test(originalText)) {
            fetch('/api/gemini/transliterate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: originalText })
            })
            .then(res => res.json())
            .then(resData => {
              if (resData.success) {
                setTranscript(prev => prev.replace(originalText.trim(), resData.text.trim()));
              }
            })
            .catch(err => console.error(err));
          }
        } else if (data.text) {
           setStatus('Transcribing: ' + data.text);
        }
      });
      socketRef.current.on('disconnect', () => {
        setStatus('Socket disconnected.');
      });

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0 && socketRef.current) {
          socketRef.current.emit('audio-chunk', event.data);
        }
      });
      
      mediaRecorderRef.current.start(500); // 500ms chunks for live testing
      setIsRecording(true);
    } catch (err: any) {
      console.error(err);
      setStatus('Error: ' + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    setIsRecording(false);
    setStatus('Stopped');
  };

  useEffect(() => {
    return () => stopRecording();
  }, []);

  if (!isVisible) return null;

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 transition-all z-50"
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl border border-gray-200 dark:border-neutral-800">
            <div className="p-4 border-b border-gray-100 dark:border-neutral-800 flex justify-between items-center bg-gray-50 dark:bg-neutral-800/50">
              <h3 className="font-bold text-gray-900 dark:text-white">Live Transcription Test</h3>
              <button onClick={() => { setIsOpen(false); stopRecording(); }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 flex flex-col gap-6">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="relative flex items-center justify-center w-32 h-32">
                  {isRecording && (
                    <div 
                      className="absolute inset-0 bg-indigo-500/20 rounded-full transition-all duration-75 ease-out"
                      style={{ 
                        transform: `scale(${1 + (audioLevel / 255) * 1.5})`,
                        opacity: audioLevel > 10 ? 0.8 : 0.2
                      }}
                    />
                  )}
                  {!isRecording ? (
                    <button 
                      onClick={startRecording}
                      className="relative z-10 w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Mic className="w-8 h-8" />
                    </button>
                  ) : (
                    <button 
                      onClick={stopRecording}
                      className="relative z-10 w-20 h-20 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                    >
                      <Square className="w-8 h-8" />
                    </button>
                  )}
                </div>
                <div className="mt-4 text-sm font-medium text-gray-500 dark:text-neutral-400">
                  {status}
                </div>
              </div>

              <div className="flex-1 bg-gray-50 dark:bg-neutral-800 p-4 rounded-xl min-h-[150px] border border-gray-200 dark:border-neutral-700">
                <p className="text-gray-800 dark:text-neutral-200 text-sm leading-relaxed font-medium">
                  {transcript || <span className="opacity-40 italic">Transcription will appear here...</span>}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
