import React, { useState, useEffect } from 'react';
import { X, Check, Edit2, RefreshCw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
import { fetchJobsApi } from '../utils/api';

interface CandidatePreviewModalProps {
  isManualAdd?: boolean;
  data: any;
  onClose: () => void;
  onSave: (data: any) => void;
}

export const CandidatePreviewModal: React.FC<CandidatePreviewModalProps> = ({ data, onClose, onSave, isManualAdd }) => {
  const { isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const [isEditing, setIsEditing] = useState(isManualAdd || false);
  const [editedData, setEditedData] = useState(data);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    fetchJobsApi().then(res => setJobs(res || [])).catch(console.error);
  }, []);

  const handleChange = (field: string, value: any) => {
    if (field === 'role') {
      setEditedData(prev => ({ ...prev, role: value, matchesJD: value !== 'Not Selected' }));
    } else {
      setEditedData(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden ${
        isDarkMode ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-gray-200'
      }`}>
        <div className={`flex items-center justify-between p-4 border-b ${
          isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-gray-50'
        }`}>
          <h2 className="text-lg font-bold">Candidate Details</h2>
          <div className="flex items-center gap-2">
            {!isManualAdd && <button 
              onClick={() => setIsEditing(!isEditing)} 
              className={`p-2 rounded-xl transition-colors ${
                isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              } ${isEditing ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : ''}`}
              title={isEditing ? 'Stop Editing' : 'Edit'}
            >
              {isEditing ? <Check className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </button>}
            <button 
              onClick={onClose} 
              className={`p-2 rounded-xl transition-colors ${
                isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className={`flex-1 overflow-y-auto p-6 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
          <div className="space-y-4 max-w-lg mx-auto">
            {isEditing ? (
              <>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Full Name</label>
                  <input 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    value={editedData.name || ''} 
                    onChange={e => handleChange('name', e.target.value)} 
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Email</label>
                  <input 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    value={editedData.email || ''} 
                    onChange={e => handleChange('email', e.target.value)} 
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Applied Role</label>
                  <select 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    value={editedData.role || 'Not Selected'} 
                    onChange={e => handleChange('role', e.target.value)} 
                  >
                    <option value="Not Selected">Not Selected</option>
                    {jobs.filter((j: any) => j.status === 'Active').map((job: any) => (
                      <option key={job.id} value={job.title}>{job.title}</option>
                    ))}
                    {!jobs.find(j => j.title === editedData.role) && editedData.role !== 'Not Selected' && (
                       <option value={editedData.role}>{editedData.role}</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">AI Match Score</label>
                  <input 
                    type="number"
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    value={editedData.score || 0} 
                    onChange={e => handleChange('score', parseInt(e.target.value))} 
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Status</label>
                  <select 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    value={editedData.status || 'Pending'} 
                    onChange={e => handleChange('status', e.target.value)} 
                  >
                    <option value="Recommended">Recommended</option>
                    <option value="Pending">Pending Review</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Strengths (comma separated)</label>
                  <textarea 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    rows={3} 
                    value={(editedData.strengths || []).join(', ')} 
                    onChange={e => handleChange('strengths', e.target.value.split(',').map(s => s.trim()))} 
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Weaknesses (comma separated)</label>
                  <textarea 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    rows={3} 
                    value={(editedData.weaknesses || []).join(', ')} 
                    onChange={e => handleChange('weaknesses', e.target.value.split(',').map(s => s.trim()))} 
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Resume Attachment</label>
                  <input 
                    type="file"
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleChange('resumeBase64', reader.result);
                          handleChange('resumeFilename', file.name);
                          handleChange('resumeContentType', file.type);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  {editedData.resumeFilename && <p className="text-xs text-gray-500 mt-1">Selected: {editedData.resumeFilename}</p>}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Name</div>
                      <div className="font-medium mt-1">{editedData.name}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Email</div>
                      <div className="font-medium mt-1">{editedData.email}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Role</div>
                      <div className="font-medium mt-1">{editedData.role}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Score</div>
                      <div className="font-medium mt-1">{editedData.score}%</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Status</div>
                      <div className="font-medium mt-1">{editedData.status}</div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-bold mb-2">Strengths</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-emerald-600 dark:text-emerald-400">
                    {editedData.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                
                                <div>
                  <h3 className="font-bold mb-2">Weaknesses</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-red-600 dark:text-red-400">
                    {editedData.weaknesses?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                
                {(editedData.resumeUrl || editedData.resumeFilename) && (
                  <div>
                    <h3 className="font-bold mb-2">Attachment</h3>
                    {editedData.resumeUrl ? (
                      <a 
                        href={editedData.resumeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/60 transition-colors text-sm font-medium"
                      >
                        View {editedData.resumeFilename || 'Resume'}
                      </a>
                    ) : (
                      <p className="text-sm text-gray-500">
                        {editedData.resumeFilename} (Will be uploaded on save)
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className={`p-4 border-t flex justify-end gap-3 ${
          isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-gray-50'
        }`}>

          
          <div className="flex gap-3">
            <button 
              onClick={onClose} 
              className={`px-4 py-2 font-medium text-sm rounded-xl transition-colors ${
                isDarkMode ? 'hover:bg-neutral-800 text-white' : 'hover:bg-gray-200 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button 
              onClick={() => onSave(editedData)}
              className="px-6 py-2 font-medium text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors"
            >
              Save Candidate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
