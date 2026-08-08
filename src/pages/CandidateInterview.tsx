import React, { useState, useEffect, useRef } from 'react';
import { Circle, Mic, Video, MonitorUp, PhoneOff, Minimize2, MicOff, VideoOff, Maximize2 } from 'lucide-react';
import { DeviceSelector } from '../components/DeviceSelector';
import { useWebRTC } from '../hooks/useWebRTC';

export const CandidateInterview: React.FC = () => {
  const candidateId = window.location.pathname.split('/').pop() || 'demo-room';
  const [devicesSelected, setDevicesSelected] = useState(false);
  const [videoDeviceId, setVideoDeviceId] = useState('');
  const [audioDeviceId, setAudioDeviceId] = useState('');
  const { localStream, remoteStream, toggleVideo, toggleAudio, toggleScreenShare, isScreenSharing, transcript, endCall, isUploading } = useWebRTC(devicesSelected ? candidateId : '', 'candidate-user', videoDeviceId, audioDeviceId);
  
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isCallEnded, setIsCallEnded] = useState(false);
  const [showEndScreen, setShowEndScreen] = useState(false);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const handleToggleMic = () => {
    toggleAudio();
    setIsMicOn(!isMicOn);
  };

  const handleToggleVideo = () => {
    toggleVideo();
    setIsVideoOn(!isVideoOn);
  };
  
  const handleEndCall = async () => {
    await endCall();
    setIsCallEnded(true);
    setShowEndScreen(true);
  };

  useEffect(() => {
    if (showEndScreen && !isUploading) {
      const timer = setTimeout(() => {
        setShowEndScreen(false);
        setDevicesSelected(false);
        setIsCallEnded(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showEndScreen, isUploading]);
  
  if (!devicesSelected) {
    return <DeviceSelector onDevicesSelected={(v, a) => { setVideoDeviceId(v); setAudioDeviceId(a); setDevicesSelected(true); }} onCancel={() => window.history.back()} />;
  }

  if (showEndScreen) {
    return (
      <div className="flex flex-col h-screen bg-neutral-950 items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-indigo-500/20 text-indigo-500 rounded-full flex items-center justify-center mb-6">
          <PhoneOff className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Interview Ended</h1>
        <p className="text-neutral-400 max-w-md">
          {isUploading ? 'Uploading your recording securely...' : 'You have successfully left the interview. The recording has been securely saved.'}
        </p>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-screen bg-neutral-950 p-6">
      <div className="flex-1 relative rounded-2xl overflow-hidden bg-neutral-900 shadow-xl border border-neutral-800 isolate transition-all duration-300">
        {/* Interviewer Video Feed */}
        <video 
          ref={remoteVideoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        {!remoteStream && (
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-800">
            <p className="text-neutral-500 font-medium">Waiting for interviewer to join...</p>
          </div>
        )}
        
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-semibold tracking-wide border border-white/10">
          <Circle className="w-2.5 h-2.5 fill-red-500 text-red-500 animate-pulse" />
          REC & AI Analyzing
        </div>
        
        {/* Candidate Video Feed */}
        {isVideoOn ? (
          <div className="absolute top-4 right-4 w-48 h-32 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20 bg-neutral-800">
            <video 
              ref={localVideoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="absolute top-4 right-4 w-48 h-32 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20 bg-neutral-800 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-neutral-700 flex items-center justify-center text-xl font-bold text-neutral-500">
              ME
            </div>
          </div>
        )}
        
        {transcript.length > 0 && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 max-w-2xl w-full text-center">
            <div className="bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-xl inline-block max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
              {transcript[transcript.length - 1].text}
            </div>
          </div>
        )}
        
        <button className="absolute bottom-6 left-6 p-3 rounded-xl bg-black/70 backdrop-blur-lg border border-white/10 text-white hover:bg-black/90 transition-all shadow-lg z-10" title="Minimize Video">
          <Minimize2 className="w-5 h-5" />
        </button>
        
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-6 py-3 rounded-2xl bg-black/70 backdrop-blur-lg border border-white/10">
          <button 
            onClick={handleToggleMic}
            className={`p-3 rounded-xl transition-all ${isMicOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500 text-white hover:bg-red-600'}`}>
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
          <button 
            onClick={handleToggleVideo}
            className={`p-3 rounded-xl transition-all ${isVideoOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500 text-white hover:bg-red-600'}`}>
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>
          <button 
            onClick={toggleScreenShare}
            className={`p-3 rounded-xl transition-all ${isScreenSharing ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 'bg-white/10 text-white hover:bg-white/20'}`}>
            <MonitorUp className="w-5 h-5" />
          </button>
          <div className="w-px h-8 bg-white/20 mx-2"></div>
          <button 
            onClick={handleEndCall}
            className="p-3 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-all flex items-center justify-center">
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
