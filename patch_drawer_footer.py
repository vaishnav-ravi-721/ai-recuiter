import re
with open('src/pages/Candidates.tsx', 'r') as f:
    code = f.read()

# I will find the footer and remove it.
old_footer = """            {/* Drawer Footer */}
            <div className={`p-4 border-t flex justify-between gap-3 ${
              isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'
            }`}>
              <button 
                onClick={() => {
                  setSelectedCandidate(null);
                  showAlert('Candidate Rejected', 'error');
                }}
                className={`px-4 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  isDarkMode ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-red-50 text-red-600 hover:bg-red-100'
                }`}
              >
                Reject
              </button>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResumeModal(true)}
                  className={`px-4 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                }`}>
                  Resume
                </button>
                <button 
                  onClick={async () => {
                    const candidateUrl = `${window.location.origin}/candidate-interview/${selectedCandidate._id}`;
                    try {
                      await fetch('/api/gemini/send-interview-link', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          candidateEmail: selectedCandidate.email,
                          interviewUrl: candidateUrl
                        })
                      });
                    } catch (e) {
                      console.error('Failed to send email:', e);
                    }
                    localStorage.setItem('activeInterviewId', selectedCandidate._id);
                    showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${selectedCandidate.email} with the interview link. You can now join the interview from the Sidebar.`, type: 'success' });
                  }}
                  className="px-4 py-2.5 rounded-xl font-medium text-sm transition-colors bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Interview
                </button>
              </div>
            </div>"""

code = code.replace(old_footer, "")

with open('src/pages/Candidates.tsx', 'w') as f:
    f.write(code)
