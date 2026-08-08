const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const targetState = `  const [transcript, setTranscript] = useState<{text: string, speaker: string}[]>([]);`;
const newState = `  const [transcript, setTranscript] = useState<{id: string, text: string, speaker: string, isFinal: boolean}[]>([]);`;

code = code.replace(targetState, newState);

const targetListener = `        socketRef.current?.on('transcription', (text: string, speaker: string) => {
          setTranscript(prev => [...prev, { text, speaker }]);
        });`;

const newListener = `        socketRef.current?.on('transcription', (data: {text: string, speaker: string, isFinal: boolean, speechFinal: boolean, isUtteranceEnd?: boolean}) => {
          setTranscript(prev => {
            if (data.isUtteranceEnd) {
              // Mark the last sentence for this speaker as final
              const updated = [...prev];
              for (let i = updated.length - 1; i >= 0; i--) {
                if (updated[i].speaker === data.speaker && !updated[i].isFinal) {
                  updated[i].isFinal = true;
                  break;
                }
              }
              return updated;
            }

            const updated = [...prev];
            
            // Find if there's an ongoing (non-final) sentence for this speaker
            let activeIdx = -1;
            for (let i = updated.length - 1; i >= 0; i--) {
              if (updated[i].speaker === data.speaker && !updated[i].isFinal) {
                activeIdx = i;
                break;
              }
            }

            if (activeIdx !== -1) {
              if (data.text) {
                // If the incoming text starts with the old text, or is just a continuation, 
                // wait, deepgram interim gives the full current utterance text usually.
                // But Deepgram is_final=true might just end it.
                // Wait, if it's the same utterance, interim gives the current snapshot.
                updated[activeIdx].text = updated[activeIdx].text.endsWith(' ') ? updated[activeIdx].text + data.text : data.text; // wait, deepgram interim gives the WHOLE current utterance string. So we just replace.
                updated[activeIdx].text = data.text;
                
                if (data.isFinal || data.speechFinal) {
                  updated[activeIdx].isFinal = true;
                }
              }
            } else {
              if (data.text) {
                updated.push({
                  id: Math.random().toString(36).substring(2, 9),
                  text: data.text,
                  speaker: data.speaker,
                  isFinal: data.isFinal || data.speechFinal
                });
              }
            }
            
            return updated;
          });
        });`;

code = code.replace(targetListener, newListener);
fs.writeFileSync('src/hooks/useWebRTC.ts', code);
