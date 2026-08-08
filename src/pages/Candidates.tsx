import { PdfViewer } from '../components/PdfViewer';
import React, { useState, useEffect } from 'react';
import { Search, X, Check, AlertTriangle, Plus, MoreVertical, FileText, Download, RefreshCw, Edit2, ChevronLeft, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
import { fetchCandidatesApi, updateCandidateApi } from '../utils/api';
import { CandidatePreviewModal } from '../components/CandidatePreviewModal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface Candidate {
  _id: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  score: number;
  status: 'Recommended' | 'Pending' | 'Rejected';
  date: string;
  strengths: string[];
  weaknesses: string[];
  resumeUrl?: string;
  resumeFilename?: string;
  resumeContentType?: string;
  recordingUrl?: string;
  transcription?: any;
  interviews?: { _id?: string, title?: string, recordingUrl: string, transcription?: any, createdAt?: string }[];
}

export const Candidates: React.FC = () => {
  const { isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [searchType, setSearchType] = useState('candidate');
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [showStatusSubmenu, setShowStatusSubmenu] = useState<string | null>(null);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [candidatePreviewData, setCandidatePreviewData] = useState<any>(null);
  
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [drawerTab, setDrawerTab] = useState<'details' | 'overview' | 'transcript'>('details');
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);
  const [editingInterviewId, setEditingInterviewId] = useState<string | null>(null);
  const [editInterviewTitle, setEditInterviewTitle] = useState('');
  const [showInterviewMenuId, setShowInterviewMenuId] = useState<string | null>(null);
  const [isEditingCandidate, setIsEditingCandidate] = useState(false);
  const [deleteConfirmInterviewId, setDeleteConfirmInterviewId] = useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const data = await fetchCandidatesApi();
      setCandidates(data);
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to fetch candidates', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleRenameInterview = async (interviewId: string) => {
    if (!selectedCandidate) return;
    try {
      const res = await fetch(`/api/candidates/${selectedCandidate._id}/interviews/${interviewId}/rename`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editInterviewTitle })
      });
      if (res.ok) {
        const updatedCandidate = await res.json();
        setCandidates(prev => prev.map(c => c._id === updatedCandidate._id ? updatedCandidate : c));
        setSelectedCandidate(updatedCandidate);
        setEditingInterviewId(null);
        showAlert({ title: 'Success', message: 'Interview renamed', type: 'success' });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to rename interview', type: 'error' });
    }
  };

  const confirmDeleteInterview = async () => {
    if (!selectedCandidate || !deleteConfirmInterviewId) return;
    const interviewId = deleteConfirmInterviewId;
    try {
      const res = await fetch(`/api/candidates/${selectedCandidate._id}/interviews/${interviewId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const updatedCandidate = await res.json();
        setCandidates(prev => prev.map(c => c._id === updatedCandidate._id ? updatedCandidate : c));
        
        if (selectedInterviewId === interviewId) {
          const idx = selectedCandidate.interviews?.findIndex(i => i._id === interviewId) ?? -1;
          const remaining = updatedCandidate.interviews || [];
          if (remaining.length > 0) {
            const nextInterview = remaining[idx] || remaining[remaining.length - 1];
            setSelectedInterviewId(nextInterview._id);
          } else {
            setSelectedInterviewId('none');
          }
        }
        
        setSelectedCandidate(updatedCandidate);
        setDeleteConfirmInterviewId(null);
        showAlert({ title: 'Success', message: 'Interview deleted', type: 'success' });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to delete interview', type: 'error' });
      setDeleteConfirmInterviewId(null);
    }
  };

  const activeInterview = selectedCandidate?.interviews?.find(i => i._id === selectedInterviewId) || (selectedCandidate?.interviews && selectedCandidate.interviews.length > 0 ? selectedCandidate.interviews[selectedCandidate.interviews.length - 1] : null);
  const hasInterviews = selectedCandidate?.interviews && selectedCandidate.interviews.length > 0;

  useEffect(() => {
    if (selectedCandidate && selectedCandidate.interviews && selectedCandidate.interviews.length > 0 && !selectedInterviewId) {
      const lastId = selectedCandidate.interviews[selectedCandidate.interviews.length - 1]._id;
      if (lastId) setSelectedInterviewId(lastId);
    }
  }, [selectedCandidate]);

  const handleSaveCandidate = async (data: any) => {
    try {
      const method = data._id ? 'PUT' : 'POST';
      const url = data._id ? `/api/candidates/${data._id}` : '/api/candidates';
      // if it is create we might need to add it to db properly, 
      // but for now since POST /api/candidates is not fully defined let's just assume we update or create
      // Actually we just want to update if id exists
      if (data._id) {
         await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        setCandidates(prev => prev.map(c => c._id === data._id ? { ...c, ...data } : c));
        showAlert({ title: 'Success', message: 'Candidate updated', type: 'success' });
      } else {
         const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const newCandidate = await response.json();
        setCandidates(prev => [newCandidate, ...prev]);
        showAlert({ title: 'Success', message: 'Candidate added successfully', type: 'success' });
      }
      setCandidatePreviewData(null);
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to save candidate', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/candidates/${id}`, { method: 'DELETE' });
      setCandidates(prev => prev.filter(c => c._id !== id));
      showAlert({ title: 'Success', message: 'Candidate deleted', type: 'success' });
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to delete candidate', type: 'error' });
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const filteredCandidates = candidates.filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    if (searchType === 'candidate') {
      return c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s);
    } else if (searchType === 'role') {
      return c.role.toLowerCase().includes(s);
    } else if (searchType === 'status') {
      return c.status.toLowerCase().includes(s);
    }
    return true;
  });

  return (
    <div className="h-full flex flex-col relative">
      {/* Filters */}
      <div className={`mb-6 p-2 rounded-2xl border flex flex-col sm:flex-row gap-2 w-full ${
        isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'
      }`}>
        <div className="relative flex-1">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-neutral-500' : 'text-gray-400'}`} />
          <input
            type="text"
            placeholder={`Search by ${searchType}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none bg-transparent transition-colors ${
              isDarkMode ? 'hover:bg-neutral-800 focus:bg-neutral-800' : 'hover:bg-gray-50 focus:bg-gray-50'
            }`}
          />
        </div>
        <div className="flex gap-2 items-center">
          <select 
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className={`pl-4 pr-10 py-2.5 rounded-xl text-sm outline-none border-none transition-colors cursor-pointer appearance-none bg-no-repeat bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%207l5%205%205-5%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[position:right_12px_center] bg-[length:16px_16px] ${
              isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
            }`}
          >
            <option value="candidate">Candidate</option>
            <option value="role">Applied Role</option>
            <option value="status">Status</option>
          </select>
          <button 
            onClick={() => {
              setCandidatePreviewData({
                isManualAdd: true,
                name: '', email: '', role: '', score: 50, status: 'Pending', strengths: [], weaknesses: []
              });
            }}
            className={`p-2.5 rounded-xl transition-colors shrink-0 ${
            isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}>
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={`flex-1 overflow-auto border rounded-2xl ${
        isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'
      }`}>
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className={`sticky top-0 z-10 text-xs font-medium uppercase tracking-wider ${
            isDarkMode ? 'bg-neutral-900/95 backdrop-blur text-neutral-400 border-b border-neutral-800' : 'bg-white/95 backdrop-blur text-gray-500 border-b border-gray-200'
          }`}>
            <tr>
              <th className="px-6 py-4">Candidate Name</th>
              <th className="px-6 py-4">Applied Role</th>
              <th className="px-6 py-4">AI Match Score</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Date Applied</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-neutral-800">
            {filteredCandidates.map(candidate => (
              <tr 
                key={candidate._id} 
                className={`transition-colors group ${
                  isDarkMode ? 'hover:bg-neutral-800/50' : 'hover:bg-gray-50'
                }`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm ${
                      isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {candidate.initials}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{candidate.name}</div>
                      <div className={`text-xs ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>{candidate.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium">
                  {candidate.role}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-sm w-10">{candidate.score}%</span>
                    <div className={`flex-1 h-2 rounded-full overflow-hidden ${
                      isDarkMode ? 'bg-neutral-800' : 'bg-gray-100'
                    }`}>
                      <div 
                        className={`h-full rounded-full ${
                          candidate.score >= 80 ? 'bg-emerald-500' : 
                          candidate.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${candidate.score}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                    candidate.status === 'Recommended' ? (isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border-emerald-200') :
                    candidate.status === 'Pending' ? (isDarkMode ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-yellow-50 text-yellow-700 border-yellow-200') :
                    (isDarkMode ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-red-50 text-red-700 border-red-200')
                  }`}>
                    {candidate.status}
                  </span>
                </td>
                <td className={`px-6 py-4 text-sm ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
                  {candidate.date}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="relative flex justify-end">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSubmenu(activeSubmenu === candidate._id ? null : candidate._id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isDarkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-gray-100 text-gray-500'
                      }`}
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    {activeSubmenu === candidate._id && (
                      <div className={`absolute right-8 top-0 mt-1 w-36 rounded-xl shadow-xl border overflow-visible z-20 py-1 ${
                        isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'
                      }`}>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCandidate(candidate);
                            setSelectedInterviewId(null);
                            setActiveSubmenu(null);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                            isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          View
                        </button>

                        <div className="relative group">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setShowStatusSubmenu(showStatusSubmenu === candidate._id ? null : candidate._id); }}
                            className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                              isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span>Status</span>
                            {showStatusSubmenu === candidate._id ? <ChevronDown className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                          </button>
                          {(showStatusSubmenu === candidate._id) && (
                            <div 
                              className={`absolute right-full top-0 mr-1 w-32 rounded-xl shadow-xl border overflow-hidden z-30 py-1 ${
                                isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'
                              }`}
                            >
                              {['Recommended', 'Pending', 'Rejected'].map(status => (
                                <button
                                  key={status}
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    try {
                                      await updateCandidateApi(candidate._id, { ...candidate, status });
                                      setCandidates(prev => prev.map(c => c._id === candidate._id ? { ...c, status } : c));
                                      showAlert({ title: 'Success', message: 'Status updated', type: 'success' });
                                    } catch (err) {
                                      showAlert({ title: 'Error', message: 'Failed to update status', type: 'error' });
                                    }
                                    setShowStatusSubmenu(null);
                                    setActiveSubmenu(null);
                                  }}
                                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                                    isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'
                                  }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCandidate(candidate);
                            setShowResumeModal(true);
                            setActiveSubmenu(null);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                            isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          Resume
                        </button>

                        <button 
                          onClick={async (e) => {
                            e.stopPropagation();
                            const candidateUrl = `${window.location.origin}/candidate-interview/${candidate._id}`;
                            try {
                              await fetch('/api/gemini/send-interview-link', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  candidateEmail: candidate.email,
                                  interviewUrl: candidateUrl
                                })
                              });
                            } catch (err) {
                              console.error('Failed to send email:', err);
                            }
                            localStorage.setItem('activeInterviewId', candidate._id);
                            showAlert({ 
        title: 'Interview Link Sent', 
        message: `An email has been sent to ${candidate.email}`, 
        type: 'success',
        onClose: () => {
          window.location.href = `/interview/${candidate._id}`;
        }
    });
                            setActiveSubmenu(null);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                            isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          Interview
                        </button>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(candidate._id);
                            setActiveSubmenu(null);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm transition-colors text-red-500 ${
                            isDarkMode ? 'hover:bg-neutral-700' : 'hover:bg-gray-50'
                          }`}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredCandidates.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                  No candidates found matching the filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Drawer Overlay */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 overflow-hidden flex">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
            onClick={() => setSelectedCandidate(null)}
          />
          <div className={`absolute right-0 top-0 bottom-0 w-full max-w-lg shadow-2xl flex flex-col transition-transform transform ${
            isDarkMode ? 'bg-neutral-900 border-l border-neutral-800' : 'bg-white border-l border-gray-200'
          }`}>
            
            {/* Drawer Header */}
            <div className={`p-6 border-b flex flex-col gap-6 ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl ${
                    isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {selectedCandidate.initials}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedCandidate.name}</h3>
                    <p className={`text-sm ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>{selectedCandidate.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsEditingCandidate(true)}
                    className={`p-2 rounded-xl transition-colors ${
                      isDarkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-gray-100 text-gray-500'
                    }`}
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setSelectedCandidate(null)}
                    className={`p-2 rounded-xl transition-colors ${
                      isDarkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-gray-100 text-gray-500'
                    }`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 border-b border-transparent overflow-x-auto hide-scrollbar">
                <button 
                  onClick={() => setDrawerTab('details')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    drawerTab === 'details' 
                      ? (isDarkMode ? 'bg-neutral-800 text-white' : 'bg-gray-100 text-gray-900')
                      : (isDarkMode ? 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50')
                  }`}
                >
                  Details
                </button>
                <button 
                  onClick={() => setDrawerTab('overview')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    drawerTab === 'overview' 
                      ? (isDarkMode ? 'bg-neutral-800 text-white' : 'bg-gray-100 text-gray-900')
                      : (isDarkMode ? 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50')
                  }`}
                >
                  AI Overview
                </button>
                <button 
                  onClick={() => setDrawerTab('transcript')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    drawerTab === 'transcript' 
                      ? (isDarkMode ? 'bg-neutral-800 text-white' : 'bg-gray-100 text-gray-900')
                      : (isDarkMode ? 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50')
                  }`}
                >
                  Interview Transcript
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {drawerTab === 'details' ? (
                <div className="space-y-6">
                  <div className={`p-5 rounded-2xl border flex flex-col gap-4 ${isDarkMode ? 'bg-neutral-800/50 border-neutral-700' : 'bg-gray-50 border-gray-200'}`}>
                    <h4 className="font-bold text-lg">Candidate Information</h4>
                    <div>
                      <div className={`text-xs uppercase tracking-wider font-semibold mb-1 ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>Full Name</div>
                      <div className="font-medium">{selectedCandidate.name}</div>
                    </div>
                    <div>
                      <div className={`text-xs uppercase tracking-wider font-semibold mb-1 ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>Email Address</div>
                      <div className="font-medium">{selectedCandidate.email}</div>
                    </div>
                    <div>
                      <div className={`text-xs uppercase tracking-wider font-semibold mb-1 ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>Applied Role</div>
                      <div className="font-medium">{selectedCandidate.role}</div>
                    </div>
                    <div>
                      <div className={`text-xs uppercase tracking-wider font-semibold mb-1 ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>Date Applied</div>
                      <div className="font-medium">{selectedCandidate.date}</div>
                    </div>
                  </div>
                </div>
              ) : drawerTab === 'overview' ? (
                <div className="space-y-6">
                  {/* Score Banner */}
                  <div className={`p-5 rounded-2xl border ${
                    isDarkMode ? 'bg-neutral-800/50 border-neutral-700' : 'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex justify-between items-center mb-4">
                      <span className={`text-sm font-medium ${isDarkMode ? 'text-neutral-400' : 'text-gray-600'}`}>
                        Gemini Recommendation
                      </span>
                      <select 
                        value={selectedCandidate.status}
                        onChange={async (e) => {
                          const status = e.target.value as any;
                          try {
                            await updateCandidateApi(selectedCandidate._id, { ...selectedCandidate, status });
                            setCandidates(prev => prev.map(c => c._id === selectedCandidate._id ? { ...c, status } : c));
                            setSelectedCandidate({ ...selectedCandidate, status });
                            showAlert({ title: 'Success', message: 'Status updated', type: 'success' });
                          } catch (err) {
                            showAlert({ title: 'Error', message: 'Failed to update status', type: 'error' });
                          }
                        }}
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer outline-none ${
                        selectedCandidate.status === 'Recommended' ? (isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border-emerald-200') :
                        selectedCandidate.status === 'Pending' ? (isDarkMode ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-yellow-50 text-yellow-700 border-yellow-200') :
                        (isDarkMode ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-red-50 text-red-700 border-red-200')
                      }`}>
                        <option value="Recommended" className="bg-white text-gray-900 dark:bg-neutral-800 dark:text-white">Recommended</option>
                        <option value="Pending" className="bg-white text-gray-900 dark:bg-neutral-800 dark:text-white">Pending</option>
                        <option value="Rejected" className="bg-white text-gray-900 dark:bg-neutral-800 dark:text-white">Rejected</option>
                      </select>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-5xl font-bold ${
                        selectedCandidate.score >= 80 ? 'text-emerald-500' : 
                        selectedCandidate.score >= 60 ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {selectedCandidate.score}%
                      </span>
                      <span className={`text-lg font-medium ${isDarkMode ? 'text-neutral-500' : 'text-gray-400'}`}>
                        / 100
                      </span>
                    </div>
                  </div>

                  {/* AI Insights */}
                  <div>
                    <h4 className="text-lg font-bold mb-4">AI Insights</h4>
                    
                    <div className="space-y-4">
                      <div className={`p-5 rounded-2xl border ${
                        isDarkMode ? 'bg-emerald-950/20 border-emerald-900/30' : 'bg-emerald-50/50 border-emerald-100'
                      }`}>
                        <h5 className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400 mb-3 text-sm">
                          <Check className="w-4 h-4" />
                          Strengths
                        </h5>
                        <ul className={`space-y-2 text-sm ${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}`}>
                          {selectedCandidate.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-emerald-500 mt-1">•</span>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className={`p-5 rounded-2xl border ${
                        isDarkMode ? 'bg-yellow-950/20 border-yellow-900/30' : 'bg-yellow-50/50 border-yellow-100'
                      }`}>
                        <h5 className="flex items-center gap-2 font-semibold text-yellow-600 dark:text-yellow-500 mb-3 text-sm">
                          <AlertTriangle className="w-4 h-4" />
                          Considerations
                        </h5>
                        <ul className={`space-y-2 text-sm ${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}`}>
                          {selectedCandidate.weaknesses.map((w, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-yellow-500 mt-1">•</span>
                              {w}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col h-full gap-4">
                  {hasInterviews || activeInterview?.recordingUrl ? (
                    <>
                      <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-center justify-between mb-3 relative">
                           {hasInterviews ? (
                              <div className="flex gap-2 items-center w-full max-w-sm">
                                <select 
                                  value={selectedInterviewId || ''} 
                                  onChange={(e) => setSelectedInterviewId(e.target.value)}
                                  className={`flex-1 p-2 rounded-lg text-sm font-medium border ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                                >
                                  {selectedCandidate.interviews?.map((intw) => (
                                    <option key={intw._id} value={intw._id}>{intw.title || 'Untitled Interview'}</option>
                                  ))}
                                </select>
                                <button 
                                  onClick={() => setShowInterviewMenuId(showInterviewMenuId === selectedInterviewId ? null : selectedInterviewId)}
                                  className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-gray-100'}`}
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>
                                
                                {showInterviewMenuId === selectedInterviewId && (
                                  <div className={`absolute right-0 top-10 mt-1 w-32 rounded-lg shadow-lg border z-10 ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'}`}>
                                    <button 
                                      className="w-full text-left px-4 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5"
                                      onClick={() => {
                                        setEditingInterviewId(selectedInterviewId);
                                        setEditInterviewTitle(activeInterview?.title || '');
                                        setShowInterviewMenuId(null);
                                      }}
                                    >Rename</button>
                                    <button 
                                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-black/5 dark:hover:bg-white/5"
                                      onClick={() => {
                                        if (selectedInterviewId) setDeleteConfirmInterviewId(selectedInterviewId);
                                        setShowInterviewMenuId(null);
                                      }}
                                    >Delete</button>
                                  </div>
                                )}
                              </div>
                           ) : (
                              <h4 className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Interview Recording</h4>
                           )}
                        </div>
                        
                        <audio 
                          ref={audioRef}
                          controls 
                          src={activeInterview?.recordingUrl} 
                          className="w-full"
                          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                        />
                      </div>
                      
                      {/* Rename Interview Modal */}
                      {editingInterviewId === selectedInterviewId && selectedInterviewId ? (
                        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
                          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingInterviewId(null)} />
                          <div className={`relative w-full max-w-sm rounded-xl shadow-2xl overflow-hidden p-6 ${isDarkMode ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-gray-200'}`}>
                            <h3 className="text-lg font-bold mb-4">Rename Interview</h3>
                            <input 
                              value={editInterviewTitle}
                              onChange={(e) => setEditInterviewTitle(e.target.value)}
                              placeholder="Enter interview name"
                              className={`w-full p-3 mb-6 text-sm rounded-lg border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-gray-50 border-gray-300'}`}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleRenameInterview(selectedInterviewId);
                                if (e.key === 'Escape') setEditingInterviewId(null);
                              }}
                            />
                            <div className="flex items-center justify-end gap-3">
                              <button 
                                onClick={() => setEditingInterviewId(null)}
                                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${isDarkMode ? 'hover:bg-neutral-800 border-neutral-700' : 'hover:bg-gray-100 border-gray-300'}`}
                              >Cancel</button>
                              <button 
                                onClick={() => handleRenameInterview(selectedInterviewId)}
                                className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                              >Save</button>
                            </div>
                          </div>
                        </div>
                      ) : null}
                      
                      {activeInterview?.transcription && activeInterview.transcription.results?.channels && activeInterview.transcription.results.channels[0] ? (
                        <div className={`flex-1 overflow-y-auto p-4 rounded-xl border ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
                          {activeInterview.transcription.results.channels[0].alternatives[0].paragraphs?.paragraphs?.map((p: any, i: number) => (
                            <div key={i} className={`mb-4 flex gap-3 ${p.speaker === 0 ? 'flex-row-reverse' : ''}`}>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white ${p.speaker === 0 ? 'bg-emerald-500' : 'bg-indigo-600'}`}>
                                {p.speaker === 0 ? 'C' : 'AI'}
                              </div>
                              <div className={`flex-1 flex flex-col ${p.speaker === 0 ? 'items-end' : ''}`}>
                                <div className="text-xs font-semibold mb-1">{p.speaker === 0 ? 'Candidate' : 'AI Recruiter'}</div>
                                <div className={`text-sm p-3 rounded-2xl ${p.speaker === 0 ? 'rounded-tr-none bg-indigo-600 text-white' : (isDarkMode ? 'rounded-tl-none bg-neutral-800 text-neutral-200' : 'rounded-tl-none bg-gray-100 text-gray-800')}`}>
                                  {p.sentences?.map((s: any, j: number) => (
                                    <span 
                                      key={j}
                                      className={`transition-colors ${currentTime >= s.start && currentTime <= s.end ? (p.speaker === 0 ? 'text-emerald-300 font-medium bg-black/20' : (isDarkMode ? 'text-white bg-indigo-500/30' : 'text-black bg-indigo-200/50')) : ''}`}
                                    >
                                      {s.text}{' '}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 py-10">
                          <p>Transcription is processing or not available.</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 py-10">
                      <AlertTriangle className="w-12 h-12 mb-3" />
                      <p>Interview recording not available.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            
          </div>
        </div>
      )}

      {isEditingCandidate && selectedCandidate && (
        <CandidatePreviewModal 
          data={selectedCandidate}
          onClose={() => setIsEditingCandidate(false)}
          onSave={async (editedData) => {
            try {
              setIsEditingCandidate(false);
              setLoading(true);
              await updateCandidateApi(selectedCandidate._id, editedData);
              showAlert({ title: 'Success', message: 'Candidate updated successfully', type: 'success' });
              setSelectedCandidate(editedData);
              fetchCandidates();
            } catch (error) {
              console.error('Update candidate error:', error);
              showAlert({ title: 'Error', message: 'Failed to update candidate', type: 'error' });
              setLoading(false);
            }
          }}
        />
      )}

      {/* Resume Modal */}
      {showResumeModal && selectedCandidate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowResumeModal(false)}
          />
          <div className={`relative w-full max-w-4xl h-[85vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden ${
            isDarkMode ? 'bg-neutral-900' : 'bg-white'
          }`}>
            <div className={`flex items-center justify-between p-4 border-b ${
              isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-gray-50'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-neutral-800 text-neutral-400' : 'bg-indigo-100 text-indigo-600'}`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{selectedCandidate.resumeFilename || 'Resume'}</h3>
                  <p className={`text-xs ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>
                    {selectedCandidate.resumeContentType || 'text/plain'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a 
                  href={selectedCandidate.resumeUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2 rounded-xl transition-colors ${
                    isDarkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-gray-200 text-gray-600'
                  }`}
                  title="Download Resume"
                >
                  <Download className="w-5 h-5" />
                </a>
                <button 
                  onClick={() => setShowResumeModal(false)}
                  className={`p-2 rounded-xl transition-colors ${
                    isDarkMode ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className={`flex-1 overflow-y-auto p-8 ${isDarkMode ? 'bg-neutral-950' : 'bg-gray-100'}`}>
              <div className={`max-w-3xl mx-auto min-h-full p-8 shadow-sm rounded-lg ${
                isDarkMode ? 'bg-neutral-900 border border-neutral-800 text-neutral-200' : 'bg-white border border-gray-200 text-gray-800'
              }`}>
                {selectedCandidate.resumeUrl ? (
                  selectedCandidate.resumeContentType === 'application/pdf' ? (
                     <PdfViewer url={selectedCandidate.resumeUrl} />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center py-20">
                      <FileText className="w-16 h-16 mb-4 text-indigo-500" />
                      <p className="mb-4">This file type cannot be previewed directly in the browser.</p>
                      <a href={selectedCandidate.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 font-medium hover:underline">
                        Download File
                      </a>
                    </div>
                  )
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-50 py-20">
                    <FileText className="w-16 h-16 mb-4" />
                    <p>No resume content available to display.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {candidatePreviewData && (
        <CandidatePreviewModal 
          isManualAdd={candidatePreviewData.isManualAdd}
          data={candidatePreviewData}
          onClose={() => setCandidatePreviewData(null)}
          onSave={handleSaveCandidate}
        />
      )}
      
      <ConfirmDialog
        isOpen={!!deleteConfirmInterviewId}
        title="Delete Interview"
        message="Are you sure you want to delete this interview recording and transcription? This action cannot be undone."
        confirmText="Delete"
        onConfirm={confirmDeleteInterview}
        onCancel={() => setDeleteConfirmInterviewId(null)}
      />
    </div>
  );
};
