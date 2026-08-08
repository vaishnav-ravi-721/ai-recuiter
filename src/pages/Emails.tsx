import React, { useState, useEffect } from 'react';
import { RefreshCw, MoreVertical } from 'lucide-react';
import { EmailMessage } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
import { fetchEmailsApi, processEmailApi, createJobApi, extractCandidateApi } from '../utils/api';
import { EmailModal } from '../components/EmailModal';
import { PreviewModal } from '../components/PreviewModal';
import { CandidatePreviewModal } from '../components/CandidatePreviewModal';
import { invalidateJobsCache } from './Jobs';

let cachedEmails: EmailMessage[] | null = null;

export const Emails: React.FC = () => {
  const [emails, setEmails] = useState<EmailMessage[]>(cachedEmails || []);
  const [loadingEmails, setLoadingEmails] = useState(!cachedEmails);
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null);
  
  const [generatingForId, setGeneratingForId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [candidatePreviewData, setCandidatePreviewData] = useState<any>(null);
  const { isDarkMode } = useTheme();
  const { showAlert } = useAlert();

  const fetchEmails = async (force = false) => {
    if (!force && cachedEmails) {
      setLoadingEmails(false);
      return;
    }
    setLoadingEmails(true);
    try {
      const data = await fetchEmailsApi();
      cachedEmails = data;
      setEmails(data);
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to fetch emails', type: 'error' });
    } finally {
      setLoadingEmails(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const handleGenerateJD = async (email: EmailMessage) => {
    setGeneratingForId(email.id as string);
    try {
      const data = await processEmailApi(email.subject, email.body, email.from, email.attachments);
      setPreviewData({ ...data, originalEmail: email });
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to generate JD', type: 'error' });
    } finally {
      setGeneratingForId(null);
    }
  };

  const handleAddCandidate = async (email: EmailMessage) => {
    if (!email.attachments || email.attachments.length === 0) {
      showAlert({ title: 'No attachments', message: 'This email does not have any attachments to extract a candidate from.', type: 'warning' });
      return;
    }
    
    // Pick the first document attachment (PDF, DOCX) or just the first one
    const attachment = email.attachments.find(a => 
      a.contentType.includes('pdf') || 
      a.contentType.includes('word') ||
      a.contentType.includes('text') ||
      a.filename.endsWith('.pdf') ||
      a.filename.endsWith('.docx')
    ) || email.attachments[0];

    setGeneratingForId(email.id as string);
    try {
      const extractedData = await extractCandidateApi(attachment, { subject: email.subject, body: email.body, from: email.from });
      setCandidatePreviewData(extractedData);
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to extract candidate', type: 'error' });
    } finally {
      setGeneratingForId(null);
    }
  };

  const handleSaveJob = async (data: any) => {
    try {
      await createJobApi({
        title: data.jd.title || 'Untitled Role',
        department: data.jd.department || 'Engineering',
        location: data.jd.location || 'Not Specified',
        status: 'Active',
        jdContent: data.jd,
        questions: data.questions
      });
      invalidateJobsCache();
      setPreviewData(null);
      showAlert({ title: 'Success', message: 'Job added successfully!', type: 'success' });
    } catch (error: any) {
      console.error(error);
      showAlert({ title: 'Error', message: error.message || 'Failed to save job', type: 'error' });
    }
  };

  const handleSaveCandidate = async (data: any) => {
    try {
      await fetch(`/api/candidates/${data._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      setCandidatePreviewData(null);
      showAlert({ title: 'Success', message: 'Candidate added successfully!', type: 'success' });
      showAlert({ title: 'Success', message: 'Navigate to candidates tab to see' });
    } catch (err: any) {
       console.error(err);
       showAlert({ title: 'Error', message: 'Failed to update candidate', type: 'error' });
    }
  };

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.dropdown-container')) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Inbox</h1>
        <button
          onClick={() => fetchEmails(true)}
          disabled={loadingEmails}
          className={`p-2 rounded-xl transition-colors disabled:opacity-50 border ${isDarkMode ? 'bg-neutral-800 border-neutral-700 hover:bg-neutral-700 text-neutral-300' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'}`}
          title="Refresh"
        >
          <RefreshCw className={`w-5 h-5 ${loadingEmails ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {loadingEmails && emails.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : (
          emails.map((email) => (
            <div key={email.id} className={`border rounded-xl p-4 flex gap-4 transition-colors group ${isDarkMode ? 'bg-neutral-900 border-neutral-800 hover:border-neutral-700' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm'}`}>
              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelectedEmail(email)}>
                <div className="flex items-baseline justify-between mb-1">
                  <span className={`font-semibold truncate pr-4 ${isDarkMode ? 'text-neutral-200' : 'text-gray-900'}`}>{email.fromName}</span>
                  <span className={`text-xs whitespace-nowrap ${isDarkMode ? 'text-neutral-500' : 'text-gray-400'}`}>
                    {new Date(email.date).toLocaleString()}
                  </span>
                </div>
                <div className={`text-sm font-medium truncate mb-1 ${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}`}>
                  {email.subject}
                </div>
                <div className={`text-xs truncate ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>
                  {email.snippet}
                </div>
              </div>
              <div className="flex items-start relative dropdown-container">
                {generatingForId === email.id && (
                  <div className="p-1.5">
                    <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
                  </div>
                )}
                <button 
                  onClick={() => setActiveDropdown(activeDropdown === email.id ? null : email.id)}
                  className={`p-1.5 rounded-lg transition-colors ${activeDropdown === email.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus:opacity-100'} ${isDarkMode ? 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}>
                  <MoreVertical className="w-5 h-5" />
                </button>
                {activeDropdown === email.id && (
                  <div className={`absolute right-0 top-10 w-40 border rounded-xl shadow-xl z-10 overflow-hidden ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-100'}`}>
                     <button onClick={() => { setSelectedEmail(email); setActiveDropdown(null); }} className={`w-full text-left px-4 py-2 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'}`}>View Email</button>
                     <button onClick={() => { handleGenerateJD(email); setActiveDropdown(null); }} className={`w-full text-left px-4 py-2 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'}`}>Generate JD</button>
                     <button onClick={() => { handleAddCandidate(email); setActiveDropdown(null); }} className={`w-full text-left px-4 py-2 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'}`}>Add Candidate</button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      
      <EmailModal 
        email={selectedEmail} 
        onClose={() => setSelectedEmail(null)} 
        onJobAdded={() => showAlert({ title: 'Success', message: 'Job added successfully!', type: 'success' })}
      />
      
      {previewData && (
        <PreviewModal 
          data={previewData} 
          onClose={() => setPreviewData(null)} 
          onSave={handleSaveJob}
          onRegenerate={() => handleGenerateJD(previewData.originalEmail)}
        />
      )}

      {candidatePreviewData && (
        <CandidatePreviewModal 
          data={candidatePreviewData}
          onClose={() => setCandidatePreviewData(null)}
          onSave={handleSaveCandidate}
        />
      )}
    </div>
  );
};
