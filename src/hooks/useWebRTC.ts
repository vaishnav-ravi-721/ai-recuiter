import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useWebRTC = (roomId: string, userId: string, videoDeviceId?: string, audioDeviceId?: string) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [transcript, setTranscript] = useState<{id: string, text: string, speaker: string, finalizedText: string, interimText: string, isSpeechFinal: boolean, isTransliterating?: boolean, isTransliterated?: boolean}[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const liveRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<BlobPart[]>([]);


  useEffect(() => {
    if (!roomId) {
      setLocalStream(null);
      setRemoteStream(null);
      setTranscript([]);
      setIsUploading(false);
      audioChunksRef.current = [];
      return;
    }
    
    socketRef.current = io(window.location.origin);
    
    const initCall = async () => {
      try {
        const videoConstraint = videoDeviceId ? { deviceId: { exact: videoDeviceId } } : true;
        const audioConstraint = audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true;
        const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraint, audio: audioConstraint });
        setLocalStream(stream);
        
        socketRef.current?.emit('join-room', roomId, userId);
        
        socketRef.current?.on('user-connected', async (newUserId) => {
          console.log('User connected', newUserId);
          peerConnectionRef.current = createPeerConnection();
          stream.getTracks().forEach(track => {
            peerConnectionRef.current?.addTrack(track, stream);
          });
          
          const offer = await peerConnectionRef.current.createOffer();
          await peerConnectionRef.current.setLocalDescription(offer);
          socketRef.current?.emit('offer', offer, newUserId);
        });

        socketRef.current?.on('offer', async (offer, senderId) => {
          peerConnectionRef.current = createPeerConnection();
          stream.getTracks().forEach(track => {
            peerConnectionRef.current?.addTrack(track, stream);
          });
          
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await peerConnectionRef.current.createAnswer();
          await peerConnectionRef.current.setLocalDescription(answer);
          socketRef.current?.emit('answer', answer, senderId);
        });

        socketRef.current?.on('answer', async (answer) => {
          await peerConnectionRef.current?.setRemoteDescription(new RTCSessionDescription(answer));
        });

        socketRef.current?.on('ice-candidate', async (candidate) => {
          try {
            await peerConnectionRef.current?.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (e) {
            console.error('Error adding received ice candidate', e);
          }
        });

      } catch (err) {
        console.error('Error accessing media devices.', err);
      }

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
    };

    initCall();
    return () => {
      localStream?.getTracks().forEach(track => track.stop());
    remoteStream?.getTracks().forEach(track => track.stop());
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
      socketRef.current?.disconnect();
      peerConnectionRef.current?.close();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
      if (liveRecorderRef.current && liveRecorderRef.current.state !== 'inactive') liveRecorderRef.current.stop();
          };
  }, [roomId, userId, videoDeviceId, audioDeviceId]);

  
  // Start recording only when both streams are connected
  useEffect(() => {
    if (!localStream || !remoteStream || mediaRecorderRef.current) return;

    
    const startRecording = async () => {
      try {
        console.log('[Deepgram Debug] 8. MediaRecorder creation');
        
        // 1. Setup Mixed Recording (for Supabase Upload)
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = audioContext.createMediaStreamDestination();
        
        if (localStream.getAudioTracks().length > 0) {
           const localSource = audioContext.createMediaStreamSource(new MediaStream([localStream.getAudioTracks()[0]]));
           localSource.connect(dest);
        }
        if (remoteStream && remoteStream.getAudioTracks().length > 0) {
           const remoteSource = audioContext.createMediaStreamSource(new MediaStream([remoteStream.getAudioTracks()[0]]));
           remoteSource.connect(dest);
        }

        const mixedStream = dest.stream;
        mediaRecorderRef.current = new MediaRecorder(mixedStream);
        mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        });
        mediaRecorderRef.current.start(1000);
        console.log('[Deepgram Debug] 9. MediaRecorder state (after creation):', mediaRecorderRef.current.state);

        // 2. Setup Live Recording (for Deepgram)
        const audioTrack = localStream.getAudioTracks()[0];
        const audioStream = audioTrack ? new MediaStream([audioTrack]) : localStream;
        
        liveRecorderRef.current = new MediaRecorder(audioStream, { mimeType: "audio/webm" });
        
        socketRef.current?.emit('start-transcription', roomId, userId);
        
        socketRef.current?.on('deepgram-reconnect-request', () => {
          socketRef.current?.emit('start-transcription', roomId, userId);
        });

        liveRecorderRef.current.addEventListener('dataavailable', (event) => {
          if (event.data.size > 0) {
            socketRef.current?.emit('audio-chunk', event.data);
          }
        });
        liveRecorderRef.current.start(250);
      } catch (err) {
        console.error('Error accessing media devices.', err);
      }
    };
    startRecording();
  }, [localStream, remoteStream, userId]);

  const createPeerConnection = () => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current?.emit('ice-candidate', event.candidate, roomId);
      }
    };

    pc.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
    };

    return pc;
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) videoTrack.enabled = !videoTrack.enabled;
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = !audioTrack.enabled;
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        
        const sender = peerConnectionRef.current?.getSenders().find(s => s.track?.kind === 'video');
        if (sender) {
          sender.replaceTrack(screenTrack);
        }
        
        screenTrack.onended = () => {
          stopScreenShare();
        };
        
        setIsScreenSharing(true);
      } else {
        stopScreenShare();
      }
    } catch (err) {
      console.error("Error sharing screen", err);
    }
  };

  const stopScreenShare = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      const sender = peerConnectionRef.current?.getSenders().find(s => s.track?.kind === 'video' || s.track?.label.includes('screen'));
      if (sender && videoTrack) {
        sender.replaceTrack(videoTrack);
      }
      setIsScreenSharing(false);
    }
  };

  const endCall = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (liveRecorderRef.current && liveRecorderRef.current.state !== 'inactive') {
      liveRecorderRef.current.stop();
    }
    
    localStream?.getTracks().forEach(track => track.stop());
    
    if (audioChunksRef.current.length > 0) {
      setIsUploading(true);
      (async () => {
        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const res = await fetch(`/api/gemini/upload-recording/${roomId}`, {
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
  };

  return {
    localStream,
    remoteStream,
    isScreenSharing,
    transcript,
    isUploading,
    toggleVideo,
    toggleAudio,
    toggleScreenShare,
    endCall
  };
};
