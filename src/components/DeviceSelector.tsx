import React, { useState, useEffect } from 'react';
import { Camera, Mic, Settings } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface DeviceSelectorProps {
  saveMode?: boolean;
  onDevicesSelected: (videoDeviceId: string, audioDeviceId: string) => void;
  onCancel: () => void;
}

export const DeviceSelector: React.FC<DeviceSelectorProps> = ({ onDevicesSelected, onCancel, saveMode = false }) => {
  const { isDarkMode } = useTheme();
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState('');
  const [selectedAudio, setSelectedAudio] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const getDevices = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videos = devices.filter(d => d.kind === 'videoinput');
        const audios = devices.filter(d => d.kind === 'audioinput');
        
        setVideoDevices(videos);
        setAudioDevices(audios);
        
        if (videos.length > 0) setSelectedVideo(videos[0].deviceId);
        if (audios.length > 0) setSelectedAudio(audios[0].deviceId);
      } catch (err) {
        console.error("Error fetching devices", err);
      }
    };
    getDevices();
  }, []);

  useEffect(() => {
    if (!selectedVideo || !selectedAudio) return;
    
    const updatePreview = async () => {
      try {
        if (stream) {
          stream.getTracks().forEach(t => t.stop());
        }
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: selectedVideo ? { exact: selectedVideo } : undefined },
          audio: { deviceId: selectedAudio ? { exact: selectedAudio } : undefined }
        });
        setStream(newStream);
        if (videoRef.current) {
          videoRef.current.srcObject = newStream;
        }
      } catch (err) {
        console.error("Preview error", err);
      }
    };
    updatePreview();
    
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [selectedVideo, selectedAudio]);

  const handleJoin = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    onDevicesSelected(selectedVideo, selectedAudio);
  };

  const handleCancel = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className={`w-full max-w-2xl rounded-2xl p-6 ${isDarkMode ? 'bg-neutral-900 text-white' : 'bg-white text-gray-900'} shadow-2xl border ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-500 flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold">{saveMode ? "Audio & Video Settings" : "Select Recording Devices"}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-inner">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover transform -scale-x-100"
              />
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Camera className="w-4 h-4 text-indigo-500" /> Camera
              </label>
              <select
                value={selectedVideo}
                onChange={(e) => setSelectedVideo(e.target.value)}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-gray-50 border-gray-200'}`}
              >
                {videoDevices.map(d => (
                  <option key={d.deviceId} value={d.deviceId}>{d.label || 'Camera'}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Mic className="w-4 h-4 text-indigo-500" /> Microphone
              </label>
              <select
                value={selectedAudio}
                onChange={(e) => setSelectedAudio(e.target.value)}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-gray-50 border-gray-200'}`}
              >
                {audioDevices.map(d => (
                  <option key={d.deviceId} value={d.deviceId}>{d.label || 'Microphone'}</option>
                ))}
              </select>
            </div>
            
            <div className="pt-4 flex gap-3">
              <button 
                onClick={handleCancel}
                className={`flex-1 py-3 rounded-xl font-medium transition-colors ${isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700' : 'bg-gray-100 hover:bg-gray-200'}`}
              >
                Cancel
              </button>
              <button 
                onClick={handleJoin}
                className="flex-1 py-3 rounded-xl font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25"
              >
                {saveMode ? 'Save' : 'Join Interview'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
