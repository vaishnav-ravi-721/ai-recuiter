sed -i '68,141d' src/hooks/useWebRTC.ts
cat << 'INNER_EOF' > snippet.txt
        const handleTranscription = (data: {text: string, speaker: string, isFinal: boolean, speechFinal: boolean, isUtteranceEnd?: boolean}) => {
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

            const textToUse = data.text;
                
            if (activeIdx === -1) {
              if (!textToUse) return updated;
              const newBubble = {
                id: Math.random().toString(36).substring(2, 9),
                speaker: data.speaker,
                finalizedText: data.isFinal ? textToUse : '',
                interimText: data.isFinal ? '' : textToUse,
                isSpeechFinal: data.speechFinal || false,
                text: textToUse
              };
              updated.push(newBubble);
              return updated;
            }
                
            // Update existing bubble
            if (data.isFinal) {
              updated[activeIdx].finalizedText = (updated[activeIdx].finalizedText + ' ' + textToUse).trim();
              updated[activeIdx].interimText = '';
            } else {
              updated[activeIdx].interimText = textToUse;
            }
                
            updated[activeIdx].isSpeechFinal = data.speechFinal || false;
            updated[activeIdx].text = (updated[activeIdx].finalizedText + ' ' + updated[activeIdx].interimText).trim();
                
            return updated;
          });
        };

        socketRef.current?.on('transcription', (data: {text: string, speaker: string, isFinal: boolean, speechFinal: boolean, isUtteranceEnd?: boolean}) => {
          const originalText = data.text;
          handleTranscription(data);
          
          if (data.isFinal && /[\u0900-\u097F]/.test(originalText)) {
            fetch('/api/gemini/transliterate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: originalText })
            })
            .then(res => res.json())
            .then(resData => {
              if (resData.success) {
                setTranscript(prev => {
                  return prev.map(bubble => {
                    if (bubble.speaker === data.speaker && bubble.finalizedText.includes(originalText.trim())) {
                      const newFinalized = bubble.finalizedText.replace(originalText.trim(), resData.text.trim());
                      return {
                        ...bubble,
                        finalizedText: newFinalized,
                        text: (newFinalized + ' ' + bubble.interimText).trim()
                      };
                    }
                    return bubble;
                  });
                });
              }
            })
            .catch(err => console.error(err));
          }
        });
INNER_EOF
sed -i '68r snippet.txt' src/hooks/useWebRTC.ts
rm snippet.txt
