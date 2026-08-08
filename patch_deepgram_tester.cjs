const fs = require('fs');

let code = fs.readFileSync('src/components/DeepgramTester.tsx', 'utf8');

const t = `      socketRef.current.on('connect', () => {
        setStatus('Socket connected. Starting transcription...');
        socketRef.current?.emit('start-transcription', 'test-room', 'tester');
      });`;

const n = `      socketRef.current.on('connect', () => {
        setStatus('Socket connected. Starting transcription...');
        socketRef.current?.emit('join-room', 'test-room', 'tester');
        socketRef.current?.emit('start-transcription', 'test-room', 'tester');
      });`;

code = code.replace(t, n);

// Add visualizer support
const t2 = `const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;`;

const n2 = `const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      // Setup audio visualization
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const drawVisualizer = () => {
        if (!isOpen) return;
        requestAnimationFrame(drawVisualizer);
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        setAudioLevel(average);
      };
      drawVisualizer();`;

code = code.replace(t2, n2);

const t3 = `const [status, setStatus] = useState<string>('Idle');`;
const n3 = `const [status, setStatus] = useState<string>('Idle');
  const [audioLevel, setAudioLevel] = useState(0);`;
code = code.replace(t3, n3);

const t4 = `                {!isRecording ? (
                  <button 
                    onClick={startRecording}
                    className="w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Mic className="w-8 h-8" />
                  </button>
                ) : (
                  <button 
                    onClick={stopRecording}
                    className="w-20 h-20 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                  >
                    <Square className="w-8 h-8" />
                  </button>
                )}`;
                
const n4 = `                <div className="relative flex items-center justify-center w-32 h-32">
                  {isRecording && (
                    <div 
                      className="absolute inset-0 bg-indigo-500/20 rounded-full transition-all duration-75 ease-out"
                      style={{ 
                        transform: \`scale(\${1 + (audioLevel / 255) * 1.5})\`,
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
                </div>`;
code = code.replace(t4, n4);

fs.writeFileSync('src/components/DeepgramTester.tsx', code);
