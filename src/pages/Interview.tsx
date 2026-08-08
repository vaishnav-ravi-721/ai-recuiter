import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { DeviceSelector } from '../components/DeviceSelector';
import { fetchCandidatesApi, fetchJobsApi } from '../utils/api';
import { useWebRTC } from '../hooks/useWebRTC';
import { CheckCircle2, XCircle } from 'lucide-react';
import { 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  MonitorUp, 
  PhoneOff,
  Sparkles,
  AlertTriangle,
  Clock,
  Circle,
  Minimize2,
  Maximize2,
  PanelRightClose,
  PanelRightOpen,
  FileText,
  MessageSquare,
  Activity,
  Database
} from 'lucide-react';

type ViewMode = 'split' | 'video-only' | 'panel-only';
type PanelTab = 'transcription' | 'data' | 'suggestion';
type DataTab = 'jd' | 'resume' | 'questions';

export const Interview: React.FC = () => {
  const { isDarkMode } = useTheme();
  
  const pathname = window.location.pathname;
  const pathnameId = pathname.includes('/interview/') ? pathname.split('/interview/')[1] : null;
  const candidateId = pathnameId || localStorage.getItem('activeInterviewId') || 'demo-room';
  const [devicesSelected, setDevicesSelected] = useState(true);
  const [videoDeviceId, setVideoDeviceId] = useState(localStorage.getItem('videoDeviceId') || '');
  const [audioDeviceId, setAudioDeviceId] = useState(localStorage.getItem('audioDeviceId') || '');
  const { localStream, remoteStream, toggleVideo, toggleAudio, transcript, endCall, isUploading } = useWebRTC(devicesSelected ? candidateId : '', 'interviewer-user', videoDeviceId, audioDeviceId);
  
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

  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [time, setTime] = useState(0);
  const [candidateData, setCandidateData] = useState<any>(null);
  const [jobData, setJobData] = useState<any>(null);
  const [candidateName, setCandidateName] = useState('Candidate');

  useEffect(() => {
    if (candidateId && candidateId !== 'demo-room') {
      Promise.all([fetchCandidatesApi(), fetchJobsApi()]).then(([candidates, jobs]) => {
        const c = candidates.find((cand: any) => cand._id === candidateId);
        if (c) {
          setCandidateData(c);
          setCandidateName(c.name);
          const j = jobs.find((job: any) => job.title === c.role);
          if (j) setJobData(j);
        }
      }).catch(console.error);
    }
  }, [candidateId]);

  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [activeTab, setActiveTab] = useState<PanelTab>('suggestion');
  const [activeDataTab, setActiveDataTab] = useState<DataTab>('jd');
  const [panelWidth, setPanelWidth] = useState(450);
  const [liveAnalytics, setLiveAnalytics] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const lastAnalyzedIndex = useRef(0);
  const transcriptRef = useRef(transcript);
  
  useEffect(() => {
    transcriptRef.current = transcript;
    
    const checkForBlock = async () => {
      const t = transcriptRef.current;
      if (t.length === 0) return;
      
      // Only consider finalized speech blocks for analysis
      const unanalyzed = t.slice(lastAnalyzedIndex.current).filter(b => b.isSpeechFinal);
      if (unanalyzed.length === 0) return;
      
      const latest = t[t.length - 1];
      // Check if speaker changed among finalized blocks, or if we have enough finalized blocks
      let speakerChanged = false;
      if (lastAnalyzedIndex.current > 0 && unanalyzed.length > 0) {
        speakerChanged = t[lastAnalyzedIndex.current - 1].speaker !== unanalyzed[unanalyzed.length - 1].speaker;
      }
      const enoughContent = unanalyzed.length >= 2;
      
      if (!isAnalyzing && (speakerChanged || enoughContent)) {
        setIsAnalyzing(true);
        // We will advance the index by how many finalized items we processed
        const lastFinalizedIdx = t.map((b, idx) => b.isSpeechFinal ? idx : -1).filter(idx => idx !== -1).pop();
        if (lastFinalizedIdx !== undefined) {
          lastAnalyzedIndex.current = lastFinalizedIdx + 1;
        }
        
        try {
          const res = await fetch('/api/gemini/analyze-transcript-block', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcriptBlock: unanalyzed })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.analysis) {
               setLiveAnalytics(prev => [data.analysis, ...prev]);
            }
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsAnalyzing(false);
        }
      }
    };
    
    checkForBlock();
  }, [transcript]);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      e.preventDefault();
      const newWidth = document.body.clientWidth - e.clientX - 32;
      setPanelWidth(Math.max(300, Math.min(newWidth, document.body.clientWidth * 0.7)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (localStream && remoteStream && !isCallEnded) {
      timer = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [localStream, remoteStream, isCallEnded]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = async () => {
    await endCall();
    setIsCallEnded(true);
    setShowEndScreen(true);
    setTime(0);
  };

  useEffect(() => {
    if (showEndScreen) {
      const timer = setTimeout(() => {
        setShowEndScreen(false);
        window.location.href = '/';
        setIsCallEnded(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showEndScreen]);

  if (!devicesSelected) {
    return <DeviceSelector onDevicesSelected={(v, a) => { setVideoDeviceId(v); setAudioDeviceId(a); setDevicesSelected(true); }} onCancel={() => window.history.back()} />;
  }

  if (showEndScreen) {
    return (
      <div className={`flex flex-col h-full items-center justify-center p-6 text-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        <div className="w-20 h-20 bg-indigo-500/20 text-indigo-500 rounded-full flex items-center justify-center mb-6">
          <PhoneOff className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Interview Ended</h1>
        <p className={`${isDarkMode ? 'text-neutral-400' : 'text-gray-600'} max-w-md`}>
          {isUploading ? 'Uploading your recording securely...' : 'The interview has ended. The recording and AI insights have been saved.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-xl font-bold flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          {`Live Interview: ${candidateName}`}
        </h2>
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium ${isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-white shadow-sm border border-gray-200 text-gray-700'}`}>
          <Clock className="w-4 h-4" />
          {formatTime(time)}
        </div>
      </div>

      <div className={`flex flex-col lg:flex-row flex-1 min-h-0 relative ${viewMode === 'split' ? 'gap-0 lg:gap-0 gap-6' : 'gap-6'}`}>
        {/* Video Area */}
        {viewMode !== 'panel-only' && (
          <div className={`flex-1 relative rounded-2xl overflow-hidden bg-neutral-900 shadow-xl border border-neutral-800 isolate ${!isResizing ? 'transition-all duration-300' : ''}`}>
            {/* Candidate Video Feed */}
            {isVideoOn ? (
              <video 
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-neutral-800">
                <div className="w-24 h-24 rounded-full bg-neutral-700 flex items-center justify-center text-4xl font-bold text-neutral-500">
                  SJ
                </div>
              </div>
            )}
            
            {!remoteStream && isVideoOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-neutral-800/80">
                <p className="text-white font-medium">Waiting for candidate...</p>
              </div>
            )}

            {/* Recording Badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-semibold tracking-wide border border-white/10">
              <Circle className="w-2.5 h-2.5 fill-red-500 text-red-500 animate-pulse" />
              REC & AI Analyzing
            </div>

            {/* Self Video Feed */}
            <div className="absolute top-4 right-4 w-48 h-32 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20 bg-neutral-800">
               <video 
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
            </div>

            {/* Collapse Video Button */}
            <button 
              onClick={() => setViewMode('panel-only')}
              className="absolute bottom-6 left-6 p-3 rounded-xl bg-black/70 backdrop-blur-lg border border-white/10 text-white hover:bg-black/90 transition-all shadow-lg z-10"
              title="Minimize Video"
            >
              <Minimize2 className="w-5 h-5" />
            </button>

            {/* Controls */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-6 py-3 rounded-2xl bg-black/70 backdrop-blur-lg border border-white/10">
              <button 
                onClick={() => {
                  toggleAudio();
                  setIsMicOn(!isMicOn);
                }}
                className={`p-3 rounded-xl transition-all ${isMicOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500 text-white hover:bg-red-600'}`}
              >
                {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
              <button 
                onClick={() => {
                  toggleVideo();
                  setIsVideoOn(!isVideoOn);
                }}
                className={`p-3 rounded-xl transition-all ${isVideoOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500 text-white hover:bg-red-600'}`}
              >
                {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              <button className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all">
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
        )}

        {/* Floating Mini Video when panel is full */}
        {viewMode === 'panel-only' && (
          <button 
            onClick={() => setViewMode('split')}
            className="absolute bottom-6 left-6 w-64 h-36 rounded-2xl overflow-hidden shadow-2xl border border-white/20 z-50 group transition-transform hover:scale-105"
            title="Expand Video"
          >
            <img 
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80" 
              alt="Candidate Mini" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Maximize2 className="w-8 h-8 text-white" />
            </div>
          </button>
        )}

        {/* Resizer */}
        {viewMode === 'split' && (
          <div 
            className="hidden lg:flex w-6 shrink-0 cursor-col-resize items-center justify-center z-10 group"
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
          >
            <div className={`w-1 h-12 rounded-full transition-colors ${isResizing ? 'bg-indigo-500' : isDarkMode ? 'bg-neutral-700 group-hover:bg-indigo-500/50' : 'bg-gray-300 group-hover:bg-indigo-500/50'}`}></div>
          </div>
        )}

        {/* AI Assistant Panel */}
        {viewMode !== 'video-only' ? (
          <div 
            className={`flex flex-col rounded-2xl shadow-xl overflow-hidden border ${!isResizing ? 'transition-all duration-300' : ''} ${viewMode === 'panel-only' ? 'flex-1' : 'w-full'} ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}
            style={viewMode === 'split' ? { width: panelWidth, flex: `0 0 ${panelWidth}px` } : {}}
          >
            <div className={`p-4 border-b flex flex-col gap-4 ${isDarkMode ? 'border-neutral-800 bg-neutral-900/50' : 'border-gray-100 bg-gray-50'}`}>
              <div className="flex justify-between items-center">
                <h3 className={`font-semibold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  AI Copilot Live
                </h3>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    Listening...
                  </span>
                  <button 
                    onClick={() => setViewMode('video-only')}
                    className={`p-1.5 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-gray-200 text-gray-500'}`}
                    title="Minimize Panel"
                  >
                    <PanelRightClose className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Main Tabs */}
              <div className="flex gap-1 overflow-x-auto no-scrollbar">
                {[
                  { id: 'transcription', label: 'Transcription', icon: MessageSquare },
                  { id: 'data', label: 'Data', icon: Database },
                  { id: 'suggestion', label: 'AI Suggestion', icon: Sparkles },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as PanelTab)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? isDarkMode ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                        : isDarkMode ? 'text-neutral-400 hover:bg-neutral-800' : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeTab === 'suggestion' && (
                <>
                  {/* AI Card: Suggested Question */}
                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                      Suggested Question
                    </div>
                    <p className={`text-sm mb-4 leading-relaxed ${isDarkMode ? 'text-indigo-100' : 'text-indigo-900'}`}>
                      "Can you elaborate on how you handled state management in the React project you mentioned at your previous role?"
                    </p>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                        Ask This
                      </button>
                      <button className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${isDarkMode ? 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'}`}>
                        Skip
                      </button>
                    </div>
                  </div>

                  {/* AI Card: Alert */}
                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-100'}`}>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500 mb-2">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Resume Discrepancy Alert
                    </div>
                    <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-amber-100/90' : 'text-amber-900'}`}>
                      Candidate mentioned 5 years of TypeScript, but resume shows it started in 2022 (2 years).
                    </p>
                  </div>
                </>
              )}

              {activeTab === 'data' && (
                <div className="h-full flex flex-col">
                  {/* Data Sub-tabs */}
                  <div className={`flex gap-1 p-1 mb-4 rounded-xl ${isDarkMode ? 'bg-neutral-800/50' : 'bg-gray-100'}`}>
                    {[
                      { id: 'jd', label: 'JD' },
                      { id: 'resume', label: 'Resume' },
                      { id: 'questions', label: 'Questions' },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveDataTab(tab.id as DataTab)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                          activeDataTab === tab.id
                            ? isDarkMode ? 'bg-neutral-700 text-white shadow-sm' : 'bg-white text-gray-900 shadow-sm'
                            : isDarkMode ? 'text-neutral-400 hover:text-neutral-300' : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  
                  <div className={`flex-1 p-4 rounded-xl border ${isDarkMode ? 'border-neutral-800 bg-neutral-900/30 text-neutral-300' : 'border-gray-200 bg-gray-50 text-gray-600'} text-sm whitespace-pre-wrap`}>
                    {activeDataTab === 'jd' && (jobData ? <p>{jobData.description}</p> : <p>Job Description details will be displayed here.</p>)}
                    {activeDataTab === 'resume' && (candidateData ? <p>{candidateData.resumeText || candidateData.resume}</p> : <p>Candidate resume information will be shown here.</p>)}
                    {activeDataTab === 'questions' && (jobData ? (
                      <ul className="list-disc pl-4 space-y-2">
                        {jobData.questions && typeof jobData.questions === 'object' && !Array.isArray(jobData.questions) ? (
                          <>
                            {Object.entries(jobData.questions).map(([category, questions]: [string, any]) => (
                              <li key={category} className="mb-2">
                                <strong className="capitalize">{category}</strong>
                                <ul className="list-circle pl-5 mt-1 space-y-1">
                                  {Array.isArray(questions) ? questions.map((q: any, i: number) => (
                                    <li key={i}>{typeof q === 'string' ? q : q.question || JSON.stringify(q)}</li>
                                  )) : null}
                                </ul>
                              </li>
                            ))}
                          </>
                        ) : Array.isArray(jobData.questions) ? jobData.questions.map((q: any, i: number) => (
                          <li key={i}>{typeof q === 'string' ? q : q.question || JSON.stringify(q)}</li>
                        )) : (typeof jobData.questions === 'string' ? <li>{jobData.questions}</li> : null)}
                      </ul>
                    ) : <p>Generated interview questions will appear here.</p>)}
                  </div>
                </div>
              )}

              {activeTab === 'transcription' && (
                <div className={`h-full p-4 rounded-xl border ${isDarkMode ? 'border-neutral-800 bg-neutral-900/30' : 'border-gray-200 bg-gray-50'} flex flex-col gap-3 overflow-y-auto`}>
                  {transcript.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-neutral-500 text-sm">
                      Waiting for speech...
                    </div>
                  ) : (
                    transcript.map((t, i) => (
                      <div key={t.id || i} className={`flex gap-3 text-sm ${t.speaker === 'interviewer-user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-10 h-10 rounded-full ${t.speaker === 'interviewer-user' ? 'bg-indigo-600' : 'bg-neutral-700'} flex items-center justify-center shrink-0 text-[10px] font-bold text-white`}>
                          {t.speaker === 'interviewer-user' ? 'Recruiter' : 'Candidate'}
                        </div>
                        <div className={`p-3 rounded-xl max-w-[85%] ${t.speaker === 'interviewer-user' ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-500 text-white') : (isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-white border text-gray-700')}`}>
                          {t.text}
                          {!t.isSpeechFinal && <span className="ml-1 inline-block w-1.5 h-3 bg-current animate-pulse opacity-50 align-middle rounded-sm"></span>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
              
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setViewMode('split')}
            className={`absolute top-4 right-4 p-3 rounded-xl shadow-lg border backdrop-blur-md z-10 transition-all hover:scale-105 ${isDarkMode ? 'bg-neutral-900/80 border-neutral-700 text-white' : 'bg-white/80 border-gray-200 text-gray-900'}`}
            title="Expand AI Copilot"
          >
            <PanelRightOpen className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
