import React, { useState } from 'react';
import { X, RefreshCw, Paperclip, Download } from 'lucide-react';
import { EmailMessage, EmailAttachment } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
import { processEmailApi, createJobApi } from '../utils/api';
import { PreviewModal } from './PreviewModal';

interface EmailModalProps {
  email: EmailMessage | null;
  onClose: () => void;
  onJobAdded: () => void; // callback when job is successfully added
}

export const EmailModal: React.FC<EmailModalProps> = ({ email, onClose, onJobAdded }) => {
  const { isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);

  if (!email) return null;

  const handleGenerateJD = async () => {
    setLoading(true);
    try {
      const data = await processEmailApi(email.subject, email.body, email.from);
      setPreviewData({...data, originalEmail: email});
    } catch (error: any) {
      console.error(error);
      showAlert({ title: 'Error', message: error.message || 'Failed to generate JD', type: 'error' });
    } finally {
      setLoading(false);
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
      setPreviewData(null);
      onJobAdded(); // close modal and optionally refresh jobs
      onClose();
    } catch (error: any) {
      console.error(error);
      showAlert({ title: 'Error', message: error.message || 'Failed to save job', type: 'error' });
    }
  };

  const handleDownloadAttachment = (att: EmailAttachment) => {
    const link = document.createElement('a');
    link.href = `data:${att.contentType};base64,${att.content}`;
    link.download = att.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (previewData) {
    return <PreviewModal 
      data={previewData} 
      onClose={() => setPreviewData(null)} 
      onSave={handleSaveJob} 
      onRegenerate={handleGenerateJD}
    />;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6">
      <div className={`border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
        <div className={`flex items-center justify-between p-6 border-b ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
          <div className="min-w-0 pr-4">
            <h2 className={`text-lg font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{email.subject}</h2>
            <div className={`text-sm mt-1 ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
              From: <span className={`font-medium ${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}`}>{email.fromName}</span> &lt;{email.from}&gt;
            </div>
          </div>
          <button 
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors shrink-0 ${isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-white text-black">
          <div 
            className="prose prose-sm max-w-none prose-neutral mb-8" 
            dangerouslySetInnerHTML={{ __html: email.body }} 
          />
          
          {email.attachments && email.attachments.length > 0 && (
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                Attachments ({email.attachments.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {email.attachments.map((att, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDownloadAttachment(att)}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-left group"
                  >
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="text-sm font-medium text-gray-900 truncate">{att.filename}</span>
                      <span className="text-xs text-gray-500">{formatSize(att.size)}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-gray-100 text-gray-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-gray-50'}`}>
          <button onClick={onClose} className={`px-4 py-2 font-medium text-sm rounded-xl transition-colors ${isDarkMode ? 'hover:bg-neutral-800 text-white' : 'hover:bg-gray-200 text-gray-700'}`}>
            Close
          </button>
          <button 
            onClick={handleGenerateJD}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 font-medium text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors disabled:opacity-50"
          >
            {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
            {loading ? 'Processing...' : 'Generate JD'}
          </button>
        </div>
      </div>
    </div>
  );
};
