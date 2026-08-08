import re
with open('src/components/CandidatePreviewModal.tsx', 'r') as f:
    code = f.read()

old_button = """          {!isManualAdd && <button 
            onClick={async () => {
              const candidateUrl = `${window.location.origin}/candidate-interview/${editedData._id || 'demo-id'}`;
              try {
                await fetch('/api/gemini/send-interview-link', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    candidateEmail: editedData.email,
                    interviewUrl: candidateUrl
                  })
                });
              } catch (e) {
                console.error('Failed to send email:', e);
              }
              localStorage.setItem('activeInterviewId', editedData._id || 'demo-id');
              showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${editedData.email} with the interview link. You can now join the interview from the Sidebar.`, type: 'success' });
            }}
            className="px-4 py-2 font-medium text-sm bg-indigo-100 hover:bg-indigo-200 text-indigo-700 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 dark:text-indigo-300 rounded-xl transition-colors"
          >
            Start Interview
          </button>}"""

code = code.replace(old_button, "")
code = code.replace("flex justify-between gap-3", "flex justify-end gap-3")

with open('src/components/CandidatePreviewModal.tsx', 'w') as f:
    f.write(code)
