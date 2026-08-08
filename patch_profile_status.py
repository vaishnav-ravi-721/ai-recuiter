import re
with open('src/pages/Candidates.tsx', 'r') as f:
    code = f.read()

old_status = """                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        selectedCandidate.status === 'Recommended' ? (isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border-emerald-200') :
                        selectedCandidate.status === 'Pending' ? (isDarkMode ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-yellow-50 text-yellow-700 border-yellow-200') :
                        (isDarkMode ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-red-50 text-red-700 border-red-200')
                      }`}>
                        {selectedCandidate.status}
                      </span>"""

new_status = """                      <select 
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
                      </select>"""

code = code.replace(old_status, new_status)

with open('src/pages/Candidates.tsx', 'w') as f:
    f.write(code)
