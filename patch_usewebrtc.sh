sed -i 's/keepalive: true,//g' src/hooks/useWebRTC.ts

cat << 'INNER_EOF' > temp_webrtc.txt
  useEffect(() => {
    if (!roomId) {
      setLocalStream(null);
      setRemoteStream(null);
      setTranscript([]);
      setIsUploading(false);
      audioChunksRef.current = [];
      return;
    }
INNER_EOF
sed -i '19,20c\
'"$(cat temp_webrtc.txt)"'
' src/hooks/useWebRTC.ts
rm temp_webrtc.txt
