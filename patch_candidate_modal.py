import re
with open('src/components/CandidatePreviewModal.tsx', 'r') as f:
    code = f.read()

# Add useEffect and state for jobs
code = code.replace("export const CandidatePreviewModal = ({ data, onClose, onSave }: any) => {", 
"""import { useEffect, useState } from 'react';
import { fetchJobsApi } from '../utils/api';

export const CandidatePreviewModal = ({ data, onClose, onSave }: any) => {
  const [jobs, setJobs] = useState<any[]>([]);
  useEffect(() => {
    fetchJobsApi().then(res => setJobs(res || [])).catch(console.error);
  }, []);
""")

# Replace Applied Role input with select
old_role_input = """                  <label className="text-sm text-gray-500 mb-1 block">Applied Role</label>
                  <input 
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`} 
                    value={editedData.role || ''} 
                    onChange={e => handleChange('role', e.target.value)} 
                  />"""

new_role_select = """                  <label className="text-sm text-gray-500 mb-1 block">Applied Role</label>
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
                  </select>"""

code = code.replace(old_role_input, new_role_select)

with open('src/components/CandidatePreviewModal.tsx', 'w') as f:
    f.write(code)

