const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const targetState = `  const [transcript, setTranscript] = useState<{id: string, text: string, speaker: string, isFinal: boolean}[]>([]);`;
const newState = `  const [transcript, setTranscript] = useState<{id: string, text: string, speaker: string, finalizedText: string, interimText: string, isSpeechFinal: boolean}[]>([]);`;

code = code.replace(targetState, newState);

const targetListenerRegex = /socketRef\.current\?\.on\('transcription', \(data: \{text: string, speaker: string, isFinal: boolean, speechFinal: boolean, isUtteranceEnd\?: boolean\}\) => \{[\s\S]*?return updated;\s*\}\);\s*\}\);/;

const newListener = `socketRef.current?.on('transcription', (data: {text: string, speaker: string, isFinal: boolean, speechFinal: boolean, isUtteranceEnd?: boolean}) => {
          setTranscript(prev => {
            const updated = [...prev];
            
            // Find the active bubble for this speaker
            let activeIdx = -1;
            for (let i = updated.length - 1; i >= 0; i--) {
              if (updated[i].speaker === data.speaker && !updated[i].isSpeechFinal) {
                activeIdx = i;
                break;
              }
            }

            if (data.isUtteranceEnd) {
              if (activeIdx !== -1) {
                updated[activeIdx].isSpeechFinal = true;
                updated[activeIdx].text = (updated[activeIdx].finalizedText + ' ' + updated[activeIdx].interimText).trim();
              }
              return updated;
            }

            if (activeIdx === -1) {
              if (!data.text) return updated;
              const newBubble = {
                id: Math.random().toString(36).substring(2, 9),
                speaker: data.speaker,
                finalizedText: data.isFinal ? data.text : '',
                interimText: data.isFinal ? '' : data.text,
                isSpeechFinal: data.speechFinal || false,
                text: data.text
              };
              updated.push(newBubble);
              return updated;
            }

            // Update existing bubble
            if (data.isFinal) {
              updated[activeIdx].finalizedText = (updated[activeIdx].finalizedText + ' ' + data.text).trim();
              updated[activeIdx].interimText = '';
            } else {
              updated[activeIdx].interimText = data.text;
            }
            
            updated[activeIdx].isSpeechFinal = data.speechFinal || false;
            updated[activeIdx].text = (updated[activeIdx].finalizedText + ' ' + updated[activeIdx].interimText).trim();

            return updated;
          });
        });`;

code = code.replace(targetListenerRegex, newListener);
fs.writeFileSync('src/hooks/useWebRTC.ts', code);
