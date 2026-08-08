
import React, { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronUp, Edit2, Check, RefreshCw, Plus } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface PreviewModalProps {
  data: {
    jd: any;
    questions: any;
    id?: string;
    isNew?: boolean;
    originalEmail?: any;
  } | null;
  onClose: () => void;
  onSave: (data: any) => void;
  onRegenerate?: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ data, onClose, onSave, onRegenerate }) => {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState<'jd' | 'questions'>('jd');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({ technical: true, behavioral: true, qualification: true, evaluationCriteria: true });
  
  const [isEditing, setIsEditing] = useState(data?.isNew || false);
  const [editedData, setEditedData] = useState(data);

  useEffect(() => {
    setEditedData(data);
    setIsEditing(data?.isNew || false);
  }, [data]);

  if (!editedData || !data) return null;

  const handleJDChange = (field: string, value: any) => {
    setEditedData({
      ...editedData,
      jd: {
        ...editedData.jd,
        [field]: value
      }
    });
  };

  const handleQuestionChange = (category: string, index: number, value: string) => {
    const newQuestions = { ...editedData.questions };
    newQuestions[category] = [...newQuestions[category]];
    newQuestions[category][index] = value;
    setEditedData({ ...editedData, questions: newQuestions });
  };

  const addQuestion = (category: string) => {
    const limits: Record<string, number> = {
      technical: 10,
      behavioral: 5,
      qualification: 5,
      evaluationCriteria: 5
    };
    
    const newQuestions = { ...editedData.questions };
    const currentList = newQuestions[category] || [];
    
    if (limits[category] && currentList.length >= limits[category]) {
      return; // Do not add more if limit reached
    }
    
    newQuestions[category] = [...currentList, ''];
    setEditedData({ ...editedData, questions: newQuestions });
  };

  const removeQuestion = (category: string, index: number) => {
    const newQuestions = { ...editedData.questions };
    newQuestions[category].splice(index, 1);
    setEditedData({ ...editedData, questions: newQuestions });
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const renderQuestions = (category: string, questions: string[]) => {
    const list = questions || [];
    return (
      <div className="space-y-3">
        {list.length === 0 && !isEditing && (
          <p className="text-sm text-gray-500 italic">No items found.</p>
        )}
        {list.map((q, i) => (
          <div key={i} className="flex gap-2 items-start">
            <span className="font-medium text-sm mt-2 text-indigo-500 w-6 shrink-0">{i + 1}.</span>
            {isEditing ? (
              <div className="flex-1 flex gap-2">
                <textarea 
                  className={`flex-1 p-2 border rounded-lg text-sm ${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`} 
                  rows={2} 
                  value={q} 
                  onChange={e => handleQuestionChange(category, i, e.target.value)} 
                />
                <button onClick={() => removeQuestion(category, i)} className="text-red-500 hover:bg-red-50 p-2 rounded shrink-0 h-fit" title="Remove"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <p className={`text-sm p-2 ${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}`}>{q}</p>
            )}
          </div>
        ))}
        {isEditing && (
          (() => {
            const limits: Record<string, number> = {
              technical: 10,
              behavioral: 5,
              qualification: 5,
              evaluationCriteria: 5
            };
            const limit = limits[category] || 10;
            if (list.length < limit) {
              return (
                <button onClick={() => addQuestion(category)} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 mt-2 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Add Item
                </button>
              );
            }
            return <p className="text-xs text-amber-500 mt-2">Maximum limit ({limit}) reached for this category.</p>;
          })()
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`w-full max-w-4xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden ${isDarkMode ? 'bg-neutral-900' : 'bg-white'}`}>
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
          <div className="flex gap-4">
            <button 
              className={`px-4 py-2 font-medium text-sm rounded-full transition-colors ${activeTab === 'jd' ? 'bg-indigo-600 text-white' : isDarkMode ? 'text-neutral-400 hover:bg-neutral-800' : 'text-gray-500 hover:bg-gray-100'}`}
              onClick={() => setActiveTab('jd')}
            >
              Job Description
            </button>
            <button 
              className={`px-4 py-2 font-medium text-sm rounded-full transition-colors ${activeTab === 'questions' ? 'bg-indigo-600 text-white' : isDarkMode ? 'text-neutral-400 hover:bg-neutral-800' : 'text-gray-500 hover:bg-gray-100'}`}
              onClick={() => setActiveTab('questions')}
            >
              Interview Content
            </button>
          </div>
          <div className="flex items-center gap-2">
            {onRegenerate && (
              <button onClick={onRegenerate} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`} title="Regenerate">
                <RefreshCw className="w-5 h-5" />
              </button>
            )}
            <button onClick={() => setIsEditing(!isEditing)} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'} ${isEditing ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : ''}`} title={isEditing ? 'Stop Editing' : 'Edit'}>
              {isEditing ? <Check className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </button>
            <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
          {activeTab === 'jd' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {editedData.originalEmail && (
                <div className={`p-4 rounded-xl border mb-6 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-3 opacity-60">Source Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="opacity-60 block text-xs">Sender Name</span>{editedData.originalEmail.fromName}</div>
                    <div><span className="opacity-60 block text-xs">Client Email Address</span>{editedData.originalEmail.from}</div>
                    <div><span className="opacity-60 block text-xs">Email Subject</span>{editedData.originalEmail.subject}</div>
                    <div><span className="opacity-60 block text-xs">Received Date/Time</span>{new Date(editedData.originalEmail.date).toLocaleString()}</div>
                  </div>
                </div>
              )}
              {isEditing && !editedData.originalEmail && (
                <div className={`p-4 rounded-xl border mb-6 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-3 opacity-60">Source Information</h4>
                  <div><label className="text-sm text-gray-500">Client Email (Optional)</label><input className={`w-full p-2 border rounded-lg mt-1 ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.clientEmail || ''} onChange={e => handleJDChange('clientEmail', e.target.value)} placeholder="Manual Entry" /></div>
                </div>
              )}
              {!isEditing && !editedData.originalEmail && (
                <div className={`p-4 rounded-xl border mb-6 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-1 opacity-60">Source Information</h4>
                  <p className="text-sm">{editedData.jd.clientEmail ? `Client Email: ${editedData.jd.clientEmail}` : 'Manual Entry'}</p>
                </div>
              )}

              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-sm text-gray-500">Job Title</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.title || ''} onChange={e => handleJDChange('title', e.target.value)} /></div>
                    <div><label className="text-sm text-gray-500">Client Name</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.clientName || ''} onChange={e => handleJDChange('clientName', e.target.value)} /></div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                     <div><label className="text-sm text-gray-500">Department</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.department || ''} onChange={e => handleJDChange('department', e.target.value)} /></div>
                     <div><label className="text-sm text-gray-500">Experience</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.experience || ''} onChange={e => handleJDChange('experience', e.target.value)} /></div>
                     <div><label className="text-sm text-gray-500">Location</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.location || ''} onChange={e => handleJDChange('location', e.target.value)} /></div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                     <div><label className="text-sm text-gray-500">Work Mode</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.workMode || ''} onChange={e => handleJDChange('workMode', e.target.value)} /></div>
                     <div><label className="text-sm text-gray-500">Employment Type</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.employmentType || ''} onChange={e => handleJDChange('employmentType', e.target.value)} /></div>
                     <div><label className="text-sm text-gray-500">Number of Openings</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.numberOfOpenings || ''} onChange={e => handleJDChange('numberOfOpenings', e.target.value)} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-sm text-gray-500">Salary / CTC</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.salary || ''} onChange={e => handleJDChange('salary', e.target.value)} /></div>
                    <div><label className="text-sm text-gray-500">Notice Period</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.noticePeriod || ''} onChange={e => handleJDChange('noticePeriod', e.target.value)} /></div>
                  </div>
                  
                  <div><label className="text-sm text-gray-500">Education</label><input className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} value={editedData.jd.education || ''} onChange={e => handleJDChange('education', e.target.value)} /></div>
                  
                  <div><label className="text-sm text-gray-500">Overview</label><textarea className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} rows={4} value={editedData.jd.overview || ''} onChange={e => handleJDChange('overview', e.target.value)} /></div>
                  <div><label className="text-sm text-gray-500">Responsibilities (one per line)</label><textarea className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} rows={6} value={(editedData.jd.responsibilities || []).join('\n')} onChange={e => handleJDChange('responsibilities', e.target.value.split('\n'))} /></div>
                  <div><label className="text-sm text-gray-500">Mandatory Skills (one per line)</label><textarea className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} rows={4} value={(editedData.jd.mandatorySkills || []).join('\n')} onChange={e => handleJDChange('mandatorySkills', e.target.value.split('\n'))} /></div>
                  <div><label className="text-sm text-gray-500">Preferred Skills (one per line)</label><textarea className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} rows={4} value={(editedData.jd.preferredSkills || []).join('\n')} onChange={e => handleJDChange('preferredSkills', e.target.value.split('\n'))} /></div>
                  <div><label className="text-sm text-gray-500">Certifications (one per line)</label><textarea className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} rows={3} value={(editedData.jd.certifications || []).join('\n')} onChange={e => handleJDChange('certifications', e.target.value.split('\n'))} /></div>
                  <div><label className="text-sm text-gray-500">Nice-to-Have Skills (one per line)</label><textarea className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} rows={3} value={(editedData.jd.niceToHaveSkills || []).join('\n')} onChange={e => handleJDChange('niceToHaveSkills', e.target.value.split('\n'))} /></div>
                </div>
              ) : (
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <h2 className="text-2xl font-bold mb-2">Role: {editedData.jd.title || 'Unknown Title'}</h2>
                  {editedData.jd.clientName && <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-4">{editedData.jd.clientName} {editedData.jd.department ? ` - ${editedData.jd.department}` : ''}</h3>}
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div>
                      <span className="block text-xs uppercase opacity-60">Experience</span>
                      <span className="font-medium">{editedData.jd.experience || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Location</span>
                      <span className="font-medium">{editedData.jd.location || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Work Mode</span>
                      <span className="font-medium">{editedData.jd.workMode || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Employment Type</span>
                      <span className="font-medium">{editedData.jd.employmentType || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Openings</span>
                      <span className="font-medium">{editedData.jd.numberOfOpenings || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Salary/CTC</span>
                      <span className="font-medium">{editedData.jd.salary || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Notice Period</span>
                      <span className="font-medium">{editedData.jd.noticePeriod || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs uppercase opacity-60">Education</span>
                      <span className="font-medium">{editedData.jd.education || '-'}</span>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold mt-6 mb-2">Overview</h3>
                  <p className="whitespace-pre-wrap">{editedData.jd.overview}</p>
                  
                  <h3 className="text-lg font-bold mt-6 mb-2">Responsibilities</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    {editedData.jd.responsibilities?.map((r: string, i: number) => <li key={i}>{r}</li>)}
                  </ul>
                  
                  <h3 className="text-lg font-bold mt-6 mb-2">Mandatory Skills</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    {editedData.jd.mandatorySkills?.map((r: string, i: number) => <li key={i}>{r}</li>)}
                  </ul>
                  
                  {(editedData.jd.preferredSkills?.length > 0) && (
                    <>
                      <h3 className="text-lg font-bold mt-6 mb-2">Preferred Skills</h3>
                      <ul className="list-disc pl-5 space-y-1">
                        {editedData.jd.preferredSkills.map((r: string, i: number) => <li key={i}>{r}</li>)}
                      </ul>
                    </>
                  )}
                  
                  {(editedData.jd.certifications?.length > 0) && (
                    <>
                      <h3 className="text-lg font-bold mt-6 mb-2">Certifications</h3>
                      <ul className="list-disc pl-5 space-y-1">
                        {editedData.jd.certifications.map((r: string, i: number) => <li key={i}>{r}</li>)}
                      </ul>
                    </>
                  )}
                  
                  {(editedData.jd.niceToHaveSkills?.length > 0) && (
                    <>
                      <h3 className="text-lg font-bold mt-6 mb-2">Nice-to-Have Skills</h3>
                      <ul className="list-disc pl-5 space-y-1">
                        {editedData.jd.niceToHaveSkills.map((r: string, i: number) => <li key={i}>{r}</li>)}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-4 accordion">
              {[
                { key: 'technical', label: '10 Technical Questions' }, 
                { key: 'behavioral', label: '5 Behavioral Questions' }, 
                { key: 'qualification', label: '5 Qualification Questions' }, 
                { key: 'evaluationCriteria', label: 'Evaluation Criteria' }
              ].map(cat => (
                <div key={cat.key} className={`accordion-item border rounded-xl overflow-hidden ${isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-white'}`}>
                  <button 
                    onClick={() => toggleAccordion(cat.key)}
                    className={`accordion-header w-full flex items-center justify-between p-4 font-semibold text-left transition-colors ${isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-gray-50'}`}
                  >
                    <span>{cat.label}</span>
                    <span className="text-xl font-bold">{openAccordions[cat.key] ? '−' : '+'}</span>
                  </button>
                  {openAccordions[cat.key] && (
                    <div className="accordion-body p-4 pt-0 border-t border-transparent">
                      {renderQuestions(cat.key, editedData.questions[cat.key])}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-gray-50'}`}>
          <button onClick={onClose} className={`px-4 py-2 font-medium text-sm rounded-xl transition-colors ${isDarkMode ? 'hover:bg-neutral-800 text-white' : 'hover:bg-gray-200 text-gray-700'}`}>
            Cancel
          </button>
          <button 
            onClick={() => onSave(editedData)}
            className="px-6 py-2 font-medium text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors"
          >
            {data.id ? 'Update JD' : 'Add JD'}
          </button>
        </div>
      </div>
    </div>
  );
};
