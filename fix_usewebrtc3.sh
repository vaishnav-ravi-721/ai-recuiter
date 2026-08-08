cat src/hooks/useWebRTC.ts | sed -n '83,90p' > temp1.txt
cat << 'INNER_EOF' > snippet.txt
        const handleTranscription = (data: {text: string, speaker: string, isFinal: boolean, speechFinal: boolean, isUtteranceEnd?: boolean}, transliteratedText?: string) => {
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

            const textToUse = transliteratedText !== undefined ? transliteratedText : data.text;
            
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
          if (data.isFinal && /[\u0900-\u097F]/.test(data.text)) {
            fetch('/api/gemini/transliterate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: data.text })
            })
            .then(res => res.json())
            .then(resData => {
              if (resData.success) {
                handleTranscription(data, resData.text);
              } else {
                handleTranscription(data);
              }
            })
            .catch(() => {
              handleTranscription(data);
            });
          } else {
            handleTranscription(data);
          }
        });
      } catch (err) {
        console.error('Error accessing media devices.', err);
      }
    };

    initCall();
INNER_EOF
cat src/hooks/useWebRTC.ts | sed -n '172,$p' > temp2.txt
cat src/hooks/useWebRTC.ts | sed -n '1,82p' > final.txt
cat temp1.txt >> final.txt
cat snippet.txt >> final.txt
cat temp2.txt >> final.txt
mv final.txt src/hooks/useWebRTC.ts
rm temp1.txt temp2.txt snippet.txt
