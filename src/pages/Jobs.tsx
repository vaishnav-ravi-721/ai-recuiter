import React, { useEffect, useState, useRef } from 'react';
import { MoreVertical, RefreshCw, Plus, ChevronLeft, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
import { fetchJobsApi, updateJobStatusApi, deleteJobApi, updateJobApi, createJobApi } from '../utils/api';
import { PreviewModal } from '../components/PreviewModal';
import { ConfirmDialog } from '../components/ConfirmDialog';

let cachedJobs: any[] | null = null;

export const invalidateJobsCache = () => {
  cachedJobs = null;
};

export const Jobs: React.FC = () => {
  const { isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const [jobs, setJobs] = useState<any[]>(cachedJobs || []);
  const [loading, setLoading] = useState(!cachedJobs);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  
  // Dropdown state
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  
  const [deleteConfirmJobId, setDeleteConfirmJobId] = useState<string | null>(null);

  const fetchJobs = async (force = false) => {
    if (!force && cachedJobs) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchJobsApi();
      cachedJobs = data;
      setJobs(data);
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to fetch jobs', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateJobStatusApi(id, newStatus);
      fetchJobs(true);
      setActiveDropdown(null);
      setActiveSubmenu(null);
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to update status', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteJobApi(id);
      fetchJobs(true);
      setActiveDropdown(null);
      setDeleteConfirmJobId(null);
      showAlert({ title: 'Success', message: 'Job deleted successfully', type: 'success' });
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to delete job', type: 'error' });
    }
  };

  const handleView = (job: any) => {
    setSelectedJob({ jd: job.jdContent, questions: job.questions, id: job.id });
    setActiveDropdown(null);
  };

  const handleCreateJD = () => {
    setSelectedJob({
      jd: { title: '', clientName: '', department: '', location: '', workMode: '', employmentType: '', numberOfOpenings: '', experience: '', salary: '', noticePeriod: '', overview: '', responsibilities: [], mandatorySkills: [], preferredSkills: [], education: '', certifications: [], niceToHaveSkills: [] },
      questions: { technical: [], behavioral: [], qualification: [], evaluationCriteria: [] },
      isNew: true
    });
  };

  const handleSaveJob = async (data: any) => {
    try {
      if (data.id) {
        await updateJobApi(data.id, {
          title: data.jd.title,
          department: data.jd.department,
          location: data.jd.location,
          jdContent: data.jd,
          questions: data.questions
        });
      } else {
        await createJobApi({
          title: data.jd.title || 'Untitled Role',
          department: data.jd.department || 'Engineering',
          location: data.jd.location || 'Not Specified',
          status: 'Active',
          jdContent: data.jd,
          questions: data.questions
        });
      }
      fetchJobs(true);
      setSelectedJob(null);
      showAlert({ title: 'Success', message: data.id ? 'Job updated successfully!' : 'Job created successfully!', type: 'success' });
    } catch (err: any) {
      console.error(err);
      showAlert({ title: 'Error', message: err.message || 'Failed to save job', type: 'error' });
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.action-dropdown-container')) {
        setActiveDropdown(null);
        setActiveSubmenu(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Jobs</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchJobs(true)}
            disabled={loading}
            className={`p-2 rounded-xl transition-colors disabled:opacity-50 border ${isDarkMode ? 'bg-neutral-800 border-neutral-700 hover:bg-neutral-700 text-neutral-300' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'}`}
            title="Refresh"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleCreateJD}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create JD
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto pr-2 pb-40">
        {loading && jobs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : (
          <div className={`border rounded-2xl ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
            <div className="overflow-x-auto pb-48 rounded-2xl">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className={`text-sm ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-neutral-400' : 'bg-gray-50 border-gray-200 text-gray-500'} border-b`}>
                  <tr>
                    <th className="px-6 py-4 font-medium first:rounded-tl-2xl">Sr No</th>
                    <th className="px-6 py-4 font-medium">Job Title</th>
                    <th className="px-6 py-4 font-medium">Department</th>
                    <th className="px-6 py-4 font-medium">Location</th>
                    <th className="px-6 py-4 font-medium">Candidate</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right last:rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-neutral-800 dark:divide-neutral-800">
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      No jobs found.
                    </td>
                  </tr>
                ) : (
                  jobs.map((job, index) => (
                    <tr key={job.id} className={`transition-colors ${isDarkMode ? 'hover:bg-neutral-900/50' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-4 font-medium"><b>{index + 1}</b></td>
                      <td className="px-6 py-4">
                        <div className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{job.title}</div>
                        <div className={`text-xs ${isDarkMode ? 'text-neutral-500' : 'text-gray-500'}`}>ID: {job.id}</div>
                      </td>
                      <td className="px-6 py-4">{job.department}</td>
                      <td className="px-6 py-4">{job.location}</td>
                      <td className="px-6 py-4">
                        <span>{job.candidatesCount}</span>
                        <span className={`mx-1 ${isDarkMode ? 'text-neutral-500' : 'text-gray-400'}`}>/</span>
                        <span className="text-indigo-500 font-semibold">{job.aiMatchesCount} AI Matches</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${
                          job.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                          job.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                          'bg-red-500/10 text-red-500 border-red-500/20'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right relative action-dropdown-container">
                        <button 
                          onClick={() => setActiveDropdown(activeDropdown === job.id ? null : job.id)}
                          className={`p-1.5 rounded-lg transition-colors ${isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        
                        {/* Dropdown Menu */}
                        {activeDropdown === job.id && (
                          <div className={`absolute right-6 top-12 w-40 rounded-xl shadow-xl border z-20 py-1 ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'}`}>
                            <button 
                              onClick={() => handleView(job)}
                              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'}`}
                            >
                              View
                            </button>
                            
                            <div className="relative">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSubmenu(activeSubmenu === job.id ? null : job.id);
                                }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'}`}
                              >
                                <span>Status</span>
                                {activeSubmenu === job.id ? <ChevronDown className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                              </button>
                              
                              {/* Submenu */}
                              {activeSubmenu === job.id && (
                                <div className={`absolute right-full top-0 mr-1 w-36 rounded-xl shadow-xl border overflow-hidden py-1 ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'}`}>
                                  {['Active', 'Closed', 'Pending'].map(status => (
                                    <button 
                                      key={status}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStatusChange(job.id, status);
                                      }}
                                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'}`}
                                    >
                                      {status}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                            
                            <button 
                              onClick={() => setDeleteConfirmJobId(job.id)}
                              className={`w-full text-left px-4 py-2.5 text-sm transition-colors text-red-500 ${isDarkMode ? 'hover:bg-neutral-700' : 'hover:bg-gray-50'}`}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </div>

      {selectedJob && (
        <PreviewModal 
          data={selectedJob} 
          onClose={() => setSelectedJob(null)} 
          onSave={handleSaveJob} 
        />
      )}

      <ConfirmDialog 
        isOpen={!!deleteConfirmJobId}
        title="Delete Job"
        message="Are you sure you want to delete this job? This action cannot be undone."
        confirmText="Delete"
        onConfirm={() => deleteConfirmJobId && handleDelete(deleteConfirmJobId)}
        onCancel={() => setDeleteConfirmJobId(null)}
      />
    </div>
  );
};
