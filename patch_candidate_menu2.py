import re
with open('src/pages/Candidates.tsx', 'r') as f:
    code = f.read()

# Add states for submenu
if "const [showStatusSubmenu, setShowStatusSubmenu]" not in code:
    code = code.replace("const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);", "const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);\n  const [showStatusSubmenu, setShowStatusSubmenu] = useState<string | null>(null);")

# Find the action menu
old_menu = """                    {activeSubmenu === candidate._id && (
                      <div className={`absolute right-8 top-0 mt-1 w-32 rounded-xl shadow-xl border overflow-hidden z-20 py-1 ${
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
                    )}"""

new_menu = """                    {activeSubmenu === candidate._id && (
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
                            onMouseEnter={() => setShowStatusSubmenu(candidate._id)}
                            onMouseLeave={() => setShowStatusSubmenu(null)}
                            onClick={(e) => { e.stopPropagation(); setShowStatusSubmenu(showStatusSubmenu === candidate._id ? null : candidate._id); }}
                            className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between ${
                              isDarkMode ? 'text-neutral-200 hover:bg-neutral-700' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            Status
                            <span className="text-xs">▶</span>
                          </button>
                          {(showStatusSubmenu === candidate._id) && (
                            <div 
                              onMouseEnter={() => setShowStatusSubmenu(candidate._id)}
                              onMouseLeave={() => setShowStatusSubmenu(null)}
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
                            showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${candidate.email}`, type: 'success' });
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
                    )}"""

code = code.replace(old_menu, new_menu)

with open('src/pages/Candidates.tsx', 'w') as f:
    f.write(code)
