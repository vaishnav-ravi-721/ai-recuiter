sed -i '82,107d' src/components/DeepgramTester.tsx
cat << 'INNER_EOF' > snippet_tester.txt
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
INNER_EOF
sed -i '82r snippet_tester.txt' src/components/DeepgramTester.tsx
rm snippet_tester.txt
