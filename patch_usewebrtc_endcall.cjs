const fs = require('fs');

let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const t = `  const endCall = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    // Stop local media tracks
    localStream?.getTracks().forEach(track => track.stop());
    
    // Upload recording
    if (audioChunksRef.current.length > 0) {
      setIsUploading(true);
      try {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const res = await fetch(\`/api/gemini/upload-recording/\${roomId}\`, {
          method: 'POST',
          body: audioBlob,
          headers: {
            'Content-Type': 'audio/webm',
          },
        });
        
        if (res.ok) {
          const data = await res.json();
          console.log('Recording uploaded successfully:', data);
        } else {
          console.error('Failed to upload recording:', await res.text());
        }
      } catch (err) {
        console.error('Error uploading recording:', err);
      } finally {
        setIsUploading(false);
      }
    }
  };`;

const n = `  const endCall = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (liveRecorderRef.current && liveRecorderRef.current.state !== 'inactive') {
      liveRecorderRef.current.stop();
    }
    
    // Stop local media tracks
    localStream?.getTracks().forEach(track => track.stop());
    
    // Upload recording
    if (audioChunksRef.current.length > 0) {
      setIsUploading(true);
      (async () => {
        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const res = await fetch(\`/api/gemini/upload-recording/\${roomId}\`, {
            method: 'POST',
            body: audioBlob,
            headers: {
              'Content-Type': 'audio/webm',
            },
          });
          
          if (res.ok) {
            const data = await res.json();
            console.log('Recording uploaded successfully:', data);
          } else {
            console.error('Failed to upload recording:', await res.text());
          }
        } catch (err) {
          console.error('Error uploading recording:', err);
        } finally {
          setIsUploading(false);
        }
      })();
    }
  };`;

code = code.replace(t, n);

// Also change start(250) to start(2000)
code = code.replace("liveRecorderRef.current.start(250);", "liveRecorderRef.current.start(2000);");

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
